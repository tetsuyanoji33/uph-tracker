import { useState, useCallback } from 'react'
import { useStopwatch } from './hooks/useStopwatch'
import { useRecords } from './hooks/useRecords'
import { calcThroughputPerHour, calcUphPerPerson } from './domain/uph'
import { validateAll } from './domain/validation'
import type { MeasurementRecord } from './types'
import MeasurePanel from './components/MeasurePanel'
import ResultCard from './components/ResultCard'
import HistoryList from './components/HistoryList'
import ConfirmDialog from './components/ConfirmDialog'

const OVERTIME_SEC = 8 * 3600

function normalizeNumStr(s: string): string {
  return s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
}

function App() {
  const stopwatch = useStopwatch()
  const { todayRecords, addRecord, deleteRecord } = useRecords()

  const [taskName, setTaskName] = useState('ピッキング')
  const [quantity, setQuantity] = useState('')
  const [workers, setWorkers] = useState('1')
  const [memo, setMemo] = useState('')
  const [errors, setErrors] = useState<{ quantity?: string; workers?: string; elapsedSec?: string }>({})
  const [lastResult, setLastResult] = useState<MeasurementRecord | null>(null)
  const [saveError, setSaveError] = useState(false)

  const [confirmDialog, setConfirmDialog] = useState<{
    message: string
    onConfirm: () => void
  } | null>(null)

  const handleQuantityChange = (v: string) => {
    setQuantity(normalizeNumStr(v))
    setErrors((e) => ({ ...e, quantity: undefined }))
  }

  const handleWorkersChange = (v: string) => {
    setWorkers(normalizeNumStr(v))
    setErrors((e) => ({ ...e, workers: undefined }))
  }

  const handleStop = useCallback(() => {
    stopwatch.stop()

    const elapsed = stopwatch.startedAt !== null
      ? Math.round((Date.now() - stopwatch.startedAt) / 1000)
      : 0

    if (elapsed >= OVERTIME_SEC) {
      setConfirmDialog({
        message: `計測時間が${Math.floor(elapsed / 3600)}時間を超えています。停止し忘れた可能性があります。この記録を保存しますか？`,
        onConfirm: () => {
          setConfirmDialog(null)
          saveResult(elapsed)
        },
      })
      return
    }

    saveResult(elapsed)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopwatch.startedAt])

  const saveResult = (elapsed: number) => {
    const qNum = parseInt(quantity, 10)
    const wNum = parseInt(workers, 10)

    const validation = validateAll(
      isNaN(qNum) ? NaN : qNum,
      isNaN(wNum) ? NaN : wNum,
      elapsed,
    )

    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    if (quantity !== String(qNum) || workers !== String(wNum)) {
      setErrors({
        quantity: quantity !== String(qNum) ? '点数は整数で入力してください' : undefined,
        workers: workers !== String(wNum) ? '作業人数は整数で入力してください' : undefined,
      })
      return
    }

    const throughput = calcThroughputPerHour(qNum, elapsed)
    const uph = calcUphPerPerson(qNum, wNum, elapsed)
    const startedAtISO = new Date(stopwatch.startedAt!).toISOString()
    const endedAtISO = new Date(Date.now()).toISOString()

    const record: MeasurementRecord = {
      id: crypto.randomUUID(),
      taskName: taskName.trim() || '未設定',
      quantity: qNum,
      workers: wNum,
      startedAt: startedAtISO,
      endedAt: endedAtISO,
      elapsedSec: elapsed,
      uphPerPerson: uph,
      throughputPerHour: throughput,
      memo: memo.trim(),
      createdAt: new Date().toISOString(),
    }

    const ok = addRecord(record)
    if (!ok) {
      setSaveError(true)
      setTimeout(() => setSaveError(false), 4000)
      return
    }

    setLastResult(record)
    setErrors({})
  }

  const handleRequestReset = useCallback(() => {
    if (stopwatch.status === 'running') {
      setConfirmDialog({
        message: '計測中です。リセットしますか？',
        onConfirm: () => {
          setConfirmDialog(null)
          stopwatch.reset()
          setLastResult(null)
          setErrors({})
        },
      })
    } else {
      stopwatch.reset()
      setLastResult(null)
      setErrors({})
    }
  }, [stopwatch])

  const handleDeleteRequest = useCallback((id: string) => {
    setConfirmDialog({
      message: 'この記録を削除しますか？',
      onConfirm: () => {
        setConfirmDialog(null)
        const ok = deleteRecord(id)
        if (!ok) {
          setSaveError(true)
          setTimeout(() => setSaveError(false), 4000)
        }
      },
    })
  }, [deleteRecord])

  return (
    <div>
      <h1 className="app-title">UPH計測ツール</h1>

      <MeasurePanel
        status={stopwatch.status}
        displaySec={stopwatch.status === 'stopped' ? stopwatch.elapsedSec : stopwatch.displaySec}
        onStart={stopwatch.start}
        onStop={handleStop}
        onReset={stopwatch.reset}
        onRequestReset={handleRequestReset}
        taskName={taskName}
        onTaskNameChange={setTaskName}
        quantity={quantity}
        onQuantityChange={handleQuantityChange}
        workers={workers}
        onWorkersChange={handleWorkersChange}
        memo={memo}
        onMemoChange={setMemo}
        errors={errors}
      />

      {lastResult && (
        <ResultCard
          uphPerPerson={lastResult.uphPerPerson}
          throughputPerHour={lastResult.throughputPerHour}
          workers={lastResult.workers}
          elapsedSec={lastResult.elapsedSec}
          quantity={lastResult.quantity}
        />
      )}

      <HistoryList records={todayRecords} onDelete={handleDeleteRequest} />

      {confirmDialog && (
        <ConfirmDialog
          message={confirmDialog.message}
          onConfirm={confirmDialog.onConfirm}
          onCancel={() => setConfirmDialog(null)}
        />
      )}

      {saveError && (
        <div className="toast-error">保存に失敗しました。端末の空き容量を確認してください。</div>
      )}
    </div>
  )
}

export default App
