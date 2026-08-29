import { useState, useCallback, useMemo } from 'react'
import { useStopwatch } from './useStopwatch'
import { useRecords } from './useRecords'
import { calcThroughputPerHour, calcUphPerPerson, calcAvgOrderQuantity } from '../domain/uph'
import { validateAll } from '../domain/validation'
import { normalizeNumStr } from '../lib/normalize'
import type { MeasurementRecord } from '../types'

const OVERTIME_SEC = 8 * 3600

export interface MeasurementErrors {
  quantity?: string
  orders?: string
  workers?: string
  elapsedSec?: string
}

export interface ConfirmDialogState {
  message: string
  onConfirm: () => void
}

function parseIntOrNaN(s: string): number {
  const trimmed = s.trim()
  if (trimmed === '') return NaN
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : NaN
}

export function useMeasurement() {
  const stopwatch = useStopwatch()
  const { todayRecords, addRecord, updateRecord, deleteRecord } = useRecords()

  const [taskName, setTaskName] = useState('ピッキング')
  const [orders, setOrders] = useState('')
  const [quantity, setQuantity] = useState('')
  const [workers, setWorkers] = useState('1')
  const [memo, setMemo] = useState('')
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

  const handleOrdersChange = (v: string) => {
    setOrders(normalizeNumStr(v))
    setErrors((e) => ({ ...e, orders: undefined, quantity: undefined }))
  }

  const handleWorkersChange = (v: string) => {
    setWorkers(normalizeNumStr(v))
    setErrors((e) => ({ ...e, workers: undefined }))
  }

  const saveResult = (elapsed: number) => {
    const qNum = parseIntOrNaN(quantity)
    const oNum = parseIntOrNaN(orders)
    const wNum = parseIntOrNaN(workers)

    const validation = validateAll(qNum, oNum, wNum, elapsed)
    if (!validation.valid) {
      setErrors(validation.errors)
      return
    }

    const throughput = calcThroughputPerHour(qNum, elapsed)
    const uph = calcUphPerPerson(qNum, wNum, elapsed)
    const ordersPerHour = calcUphPerPerson(oNum, wNum, elapsed)
    const avgOrderQuantity = calcAvgOrderQuantity(qNum, oNum)
    const startedAtISO = new Date(stopwatch.startedAt!).toISOString()
    const endedAtISO = new Date(Date.now()).toISOString()
    const isUpdate = sessionRecordId !== null

    const record: MeasurementRecord = {
      id: sessionRecordId ?? crypto.randomUUID(),
      taskName: taskName.trim() || '未設定',
      quantity: qNum,
      orders: oNum,
      workers: wNum,
      startedAt: startedAtISO,
      endedAt: endedAtISO,
      elapsedSec: elapsed,
      uphPerPerson: uph,
      throughputPerHour: throughput,
      avgOrderQuantity,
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

  // 保存できなかった場合の再保存、および保存後に入力を直したときの上書き保存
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

  // 入力中の値から算出する平均注文点数。計測前でも入力の妥当性確認に使える
  const liveAvgOrderQuantity = useMemo(() => {
    const qNum = parseIntOrNaN(quantity)
    const oNum = parseIntOrNaN(orders)
    if (!Number.isFinite(qNum) || !Number.isFinite(oNum) || oNum <= 0 || qNum <= 0) return null
    return calcAvgOrderQuantity(qNum, oNum)
  }, [quantity, orders])

  // 保存済みレコードと現在の入力がずれていれば上書き保存できるようにする
  const isDirty = useMemo(() => {
    if (!lastResult) return true
    return (
      parseIntOrNaN(quantity) !== lastResult.quantity ||
      parseIntOrNaN(orders) !== lastResult.orders ||
      parseIntOrNaN(workers) !== lastResult.workers ||
      (taskName.trim() || '未設定') !== lastResult.taskName ||
      memo.trim() !== lastResult.memo
    )
  }, [lastResult, quantity, orders, workers, taskName, memo])

  return {
    stopwatch,
    todayRecords,

    taskName,
    setTaskName,
    orders,
    handleOrdersChange,
    quantity,
    handleQuantityChange,
    workers,
    handleWorkersChange,
    memo,
    setMemo,

    errors,
    lastResult,
    saveError,
    confirmDialog,

    liveAvgOrderQuantity,
    canSave: stopwatch.status === 'stopped' && isDirty,
    isUpdate: lastResult !== null,

    handleStart,
    handleSave,
    handleStop,
    handleResume,
    handleRequestReset,
    handleDeleteRequest,
    dismissConfirmDialog,
  }
}
