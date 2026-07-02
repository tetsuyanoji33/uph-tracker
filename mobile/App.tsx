import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import {
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  StyleSheet,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'

import { useStopwatch } from './src/hooks/useStopwatch'
import { useRecords } from './src/hooks/useRecords'
import { calcThroughputPerHour, calcUphPerPerson, calcOrdersPerHour } from './src/domain/uph'
import { validateAll } from './src/domain/validation'
import { randomUUID } from './src/lib/id'
import type { MeasurementRecord } from './src/types'
import MeasurePanel from './src/components/MeasurePanel'
import ResultCard from './src/components/ResultCard'
import HistoryList from './src/components/HistoryList'
import ConfirmDialog from './src/components/ConfirmDialog'
import { colors, space, font } from './src/theme'

const OVERTIME_SEC = 8 * 3600

function normalizeNumStr(s: string): string {
  return s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
}

export default function App() {
  const stopwatch = useStopwatch()
  const { todayRecords, addRecord, deleteRecord } = useRecords()

  const [taskName, setTaskName] = useState('ピッキング')
  const [quantity, setQuantity] = useState('')
  const [workers, setWorkers] = useState('1')
  const [memo, setMemo] = useState('')
  const [avgOrderQuantity, setAvgOrderQuantity] = useState('')
  const [errors, setErrors] = useState<{ quantity?: string; workers?: string; elapsedSec?: string; avgOrderQuantity?: string }>({})
  const [lastResult, setLastResult] = useState<MeasurementRecord | null>(null)
  const [saveError, setSaveError] = useState(false)

  const [confirmDialog, setConfirmDialog] = useState<{
    message: string
    onConfirm: () => void
  } | null>(null)

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  const showSaveError = useCallback(() => {
    setSaveError(true)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setSaveError(false), 4000)
  }, [])

  const handleQuantityChange = (v: string) => {
    setQuantity(normalizeNumStr(v))
    setErrors((e) => ({ ...e, quantity: undefined }))
  }

  const handleWorkersChange = (v: string) => {
    setWorkers(normalizeNumStr(v))
    setErrors((e) => ({ ...e, workers: undefined }))
  }

  const handleAvgOrderQuantityChange = (v: string) => {
    setAvgOrderQuantity(normalizeNumStr(v))
    setErrors((e) => ({ ...e, avgOrderQuantity: undefined }))
  }

  const saveResult = useCallback(async (elapsed: number) => {
    const qNum = parseInt(quantity, 10)
    const wNum = parseInt(workers, 10)
    const aoqTrimmed = avgOrderQuantity.trim()
    const aoqNum = aoqTrimmed !== '' ? parseFloat(aoqTrimmed) : undefined

    const validation = validateAll(
      isNaN(qNum) ? NaN : qNum,
      isNaN(wNum) ? NaN : wNum,
      elapsed,
      aoqNum !== undefined ? (isNaN(aoqNum) ? NaN : aoqNum) : undefined,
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
    const ordersPerHour = aoqNum !== undefined ? calcOrdersPerHour(uph, aoqNum) : null
    const startedAtISO = new Date(stopwatch.startedAt!).toISOString()
    const endedAtISO = new Date(Date.now()).toISOString()

    const record: MeasurementRecord = {
      id: randomUUID(),
      taskName: taskName.trim() || '未設定',
      quantity: qNum,
      workers: wNum,
      startedAt: startedAtISO,
      endedAt: endedAtISO,
      elapsedSec: elapsed,
      uphPerPerson: uph,
      throughputPerHour: throughput,
      avgOrderQuantity: aoqNum ?? null,
      ordersPerHour,
      memo: memo.trim(),
      createdAt: new Date().toISOString(),
    }

    const ok = await addRecord(record)
    if (!ok) {
      showSaveError()
      return
    }

    setLastResult(record)
    setErrors({})
  }, [quantity, workers, avgOrderQuantity, taskName, memo, stopwatch.startedAt, addRecord, showSaveError])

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
          void saveResult(elapsed)
        },
      })
      return
    }

    void saveResult(elapsed)
  }, [stopwatch, saveResult])

  const handleResume = useCallback(() => {
    stopwatch.resume()
    setLastResult(null)
    setErrors({})
  }, [stopwatch])

  const liveOrdersPerHour = useMemo(() => {
    if (!lastResult) return null
    const aoqTrimmed = avgOrderQuantity.trim()
    if (aoqTrimmed === '') return null
    const aoqNum = parseFloat(aoqTrimmed)
    if (!Number.isFinite(aoqNum) || aoqNum <= 0) return null
    return calcOrdersPerHour(lastResult.uphPerPerson, aoqNum)
  }, [lastResult, avgOrderQuantity])

  const liveAvgOrderQuantity = useMemo(() => {
    const aoqTrimmed = avgOrderQuantity.trim()
    if (aoqTrimmed === '') return null
    const aoqNum = parseFloat(aoqTrimmed)
    if (!Number.isFinite(aoqNum) || aoqNum <= 0) return null
    return aoqNum
  }, [avgOrderQuantity])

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
        void deleteRecord(id).then((ok) => {
          if (!ok) showSaveError()
        })
      },
    })
  }, [deleteRecord, showSaveError])

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Text style={styles.title}>UPH計測ツール</Text>

          <MeasurePanel
            status={stopwatch.status}
            displaySec={stopwatch.status === 'stopped' ? stopwatch.elapsedSec : stopwatch.displaySec}
            onStart={stopwatch.start}
            onStop={handleStop}
            onResume={handleResume}
            onRequestReset={handleRequestReset}
            taskName={taskName}
            onTaskNameChange={setTaskName}
            quantity={quantity}
            onQuantityChange={handleQuantityChange}
            workers={workers}
            onWorkersChange={handleWorkersChange}
            memo={memo}
            onMemoChange={setMemo}
            avgOrderQuantity={avgOrderQuantity}
            onAvgOrderQuantityChange={handleAvgOrderQuantityChange}
            errors={errors}
          />

          {lastResult && (
            <ResultCard
              uphPerPerson={lastResult.uphPerPerson}
              throughputPerHour={lastResult.throughputPerHour}
              workers={lastResult.workers}
              elapsedSec={lastResult.elapsedSec}
              quantity={lastResult.quantity}
              avgOrderQuantity={liveAvgOrderQuantity}
              ordersPerHour={liveOrdersPerHour}
            />
          )}

          <HistoryList records={todayRecords} onDelete={handleDeleteRequest} />
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmDialog !== null}
        message={confirmDialog?.message ?? ''}
        onConfirm={() => confirmDialog?.onConfirm()}
        onCancel={() => setConfirmDialog(null)}
      />

      {saveError && (
        <View style={styles.toast} pointerEvents="none">
          <Text style={styles.toastText}>保存に失敗しました。端末の空き容量を確認してください。</Text>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    padding: space.md,
    paddingBottom: space.xl * 2,
  },
  title: {
    textAlign: 'center',
    fontSize: font.xl,
    fontWeight: '700',
    color: colors.fg,
    marginBottom: space.lg,
  },
  toast: {
    position: 'absolute',
    bottom: space.lg,
    left: space.lg,
    right: space.lg,
    backgroundColor: colors.danger,
    paddingVertical: space.sm,
    paddingHorizontal: space.lg,
    borderRadius: 8,
    alignItems: 'center',
  },
  toastText: {
    color: colors.dangerFg,
    fontSize: font.sm,
    textAlign: 'center',
  },
})
