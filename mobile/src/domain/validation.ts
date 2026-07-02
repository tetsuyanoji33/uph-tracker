export function validateQuantity(value: number): string | null {
  if (!Number.isFinite(value)) return '点数を入力してください'
  if (!Number.isInteger(value)) return '点数は整数で入力してください'
  if (value < 1) return '点数は1以上で入力してください'
  return null
}

export function validateWorkers(value: number): string | null {
  if (!Number.isFinite(value)) return '作業人数を入力してください'
  if (!Number.isInteger(value)) return '作業人数は整数で入力してください'
  if (value < 1) return '作業人数は1以上で入力してください'
  return null
}

export function validateElapsedSec(value: number): string | null {
  if (!Number.isFinite(value)) return '計測時間が不正です'
  if (value < 1) return '計測時間が短すぎます（1秒以上必要です）'
  return null
}

export function validateAvgOrderQuantity(value: number): string | null {
  if (!Number.isFinite(value)) return '平均注文点数を入力してください'
  if (value <= 0) return '平均注文点数は0より大きい値で入力してください'
  return null
}

export interface ValidationResult {
  valid: boolean
  errors: {
    quantity?: string
    workers?: string
    elapsedSec?: string
    avgOrderQuantity?: string
  }
}

export function validateAll(quantity: number, workers: number, elapsedSec: number, avgOrderQuantity?: number): ValidationResult {
  const errors: ValidationResult['errors'] = {}
  const qErr = validateQuantity(quantity)
  const wErr = validateWorkers(workers)
  const eErr = validateElapsedSec(elapsedSec)
  if (qErr) errors.quantity = qErr
  if (wErr) errors.workers = wErr
  if (eErr) errors.elapsedSec = eErr
  if (avgOrderQuantity !== undefined) {
    const aErr = validateAvgOrderQuantity(avgOrderQuantity)
    if (aErr) errors.avgOrderQuantity = aErr
  }
  return { valid: Object.keys(errors).length === 0, errors }
}
