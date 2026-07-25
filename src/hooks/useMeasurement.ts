import { useState, useCallback, useMemo } from 'react'
import { useStopwatch } from './useStopwatch'
import { useRecords } from './useRecords'
import { calcThroughputPerHour, calcUphPerPerson, calcOrdersPerHour } from '../domain/uph'
import { validateAll } from '../domain/validation'
import { normalizeNumStr } from '../lib/normalize'
import type { MeasurementRecord } from '../types'

const OVERTIME_SEC = 8 * 3600

export interface MeasurementErrors {
  quantity?: string
  workers?: string
  elapsedSec?: string
  avgOrderQuantity?: string
}

export interface ConfirmDialogState {
  message: string
  onConfirm: () => void
}

export function useMeasurement() {
  const stopwatch = useStopwatch()
  const { todayRecords, addRecord, updateRecord, deleteRecord } = useRecords()

  const [taskName, setTaskName] = useState('ピッキング')
  const [quantity, setQuantity] = useState('')
  const [workers, setWorkers] = useState('1')
  const [memo, setMemo] = useState('')
  const [avgOrderQuantity, setAvgOrderQuantity] = useState('')
  const [errors, setErrors] = useState<MeasurementErrors>({})
  const [lastResult, setLastResult] = useState<MeasurementRecord | null>(null)
  const [saveError, setSaveError] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null)
  // 同一計測セッションで既に保存済みのレコードID（Resume→Stop時の重複保存を防ぐ）
  const [sessionRecordId, setSessionRecordId] = useState<string | null>(null)
  // 上書き保存時に初回保存の作成日時を維持するため保持する
  const [sessionCreatedAt, setSessionCreatedAt] = useState<string | null>(null)

  const handleQuantityChange = (v: string) => {
    setQuantity(normalizeNumStr(v))
    setErrors((e) => ({ ...e, quantity: undefined }))
  }

  const handleWorkersChange = (v: string) => {
    setWorkers(normalizeNumStr(v))
    setErrors((e) => ({ ...e, workers: undefined }))
  }

  const handleAvgOrderQuantityChange = (v: string) => {
    const normalized = normalizeNumStr(v)
    setAvgOrderQuantity(normalized)
    setErrors((e) => ({ ...e, avgOrderQuantity: undefined }))

    // 保存済みレコードがある場合は対応件数を再計算して履歴にも反映する
    if (sessionRecordId !== null && lastResult !== null) {
      const trimmed = normalized.trim()
      const num = trimmed !== '' ? parseFloat(trimmed) : NaN
      const isValid = Number.isFinite(num) && num > 0
      updateRecord({
        ...lastResult,
        avgOrderQuantity: isValid ? num : null,
        ordersPerHour: isValid ? calcOrdersPerHour(lastResult.uphPerPerson, num) : null,
      })
    }
  }

  const saveResult = (elapsed: number) => {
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
    const isUpdate = sessionRecordId !== null

    const record: MeasurementRecord = {
      id: sessionRecordId ?? crypto.randomUUID(),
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
      createdAt: sessionCreatedAt ?? new Date().toISOString(),
    }

    const ok = isUpdate ? updateRecord(record) : addRecord(record)
    if (!ok) {
      setSaveError(true)
      setTimeout(() => setSaveError(false), 4000)
      return
    }

    setSessionRecordId(record.id)
    setSessionCreatedAt(record.createdAt)
    setLastResult(record)
    setErrors({})
  }

  const clearSession = () => {
    setSessionRecordId(null)
    setSessionCreatedAt(null)
    setLastResult(null)
    setErrors({})
  }

  const handleStart = () => {
    clearSession()
    stopwatch.start()
  }

  const handleStop = () => {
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
  }

  // バリデーションエラーで保存できなかった場合の再保存
  const handleSave = () => {
    saveResult(stopwatch.elapsedSec)
  }

  const handleResume = () => {
    stopwatch.resume()
    setLastResult(null)
    setErrors({})
  }

  const handleRequestReset = useCallback(() => {
    if (stopwatch.status === 'running') {
      setConfirmDialog({
        message: '計測中です。リセットしますか？',
        onConfirm: () => {
          setConfirmDialog(null)
          stopwatch.reset()
          clearSession()
        },
      })
    } else {
      stopwatch.reset()
      clearSession()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
          return
        }
        // 計測中セッションのレコードを消した場合は上書き対象を解除する
        if (id === sessionRecordId) {
          setSessionRecordId(null)
          setSessionCreatedAt(null)
          setLastResult(null)
        }
      },
    })
  }, [deleteRecord, sessionRecordId])

  const dismissConfirmDialog = useCallback(() => {
    setConfirmDialog(null)
  }, [])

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

  return {
    stopwatch,
    todayRecords,

    taskName,
    setTaskName,
    quantity,
    handleQuantityChange,
    workers,
    handleWorkersChange,
    memo,
    setMemo,
    avgOrderQuantity,
    handleAvgOrderQuantityChange,

    errors,
    lastResult,
    saveError,
    confirmDialog,

    liveOrdersPerHour,
    liveAvgOrderQuantity,
    canSave: stopwatch.status === 'stopped' && lastResult === null,

    handleStart,
    handleSave,
    handleStop,
    handleResume,
    handleRequestReset,
    handleDeleteRequest,
    dismissConfirmDialog,
  }
}
