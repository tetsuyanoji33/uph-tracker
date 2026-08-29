export function validateQuantity(value: number): string | null {
  if (!Number.isFinite(value)) return '受注点数を入力してください'
  if (!Number.isInteger(value)) return '受注点数は整数で入力してください'
  if (value < 1) return '受注点数は1以上で入力してください'
  return null
}

export function validateOrders(value: number): string | null {
  if (!Number.isFinite(value)) return 'オーダー数を入力してください'
  if (!Number.isInteger(value)) return 'オーダー数は整数で入力してください'
  if (value < 1) return 'オーダー数は1以上で入力してください'
  return null
}

export function validateWorkers(value: number): string | null {
  if (!Number.isFinite(value)) return '作業者人数を入力してください'
  if (!Number.isInteger(value)) return '作業者人数は整数で入力してください'
  if (value < 1) return '作業者人数は1以上で入力してください'
  return null
}

export function validateElapsedSec(value: number): string | null {
  if (!Number.isFinite(value)) return '計測時間が不正です'
  if (value < 1) return '計測時間が短すぎます（1秒以上必要です）'
  return null
}

export interface ValidationResult {
  valid: boolean
  errors: {
    quantity?: string
    orders?: string
    workers?: string
    elapsedSec?: string
  }
}

export function validateAll(
  quantity: number,
  orders: number,
  workers: number,
  elapsedSec: number,
): ValidationResult {
  const errors: ValidationResult['errors'] = {}
  const qErr = validateQuantity(quantity)
  const oErr = validateOrders(orders)
  const wErr = validateWorkers(workers)
  const eErr = validateElapsedSec(elapsedSec)
  if (qErr) errors.quantity = qErr
  if (oErr) errors.orders = oErr
  if (wErr) errors.workers = wErr
  if (eErr) errors.elapsedSec = eErr
  // 1オーダーは最低1点あるため、受注点数がオーダー数を下回ることはない
  if (!qErr && !oErr && quantity < orders) {
    errors.quantity = '受注点数はオーダー数以上で入力してください'
  }
  return { valid: Object.keys(errors).length === 0, errors }
}
