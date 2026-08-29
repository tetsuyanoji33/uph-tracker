import type { MeasurementRecord } from '../types'

const STORAGE_KEY = 'uph_records'

function isClient(): boolean {
  return typeof window !== 'undefined'
}

/**
 * オーダー数を直接入力する形式に変わる前のレコードを補完する。
 * 旧形式は平均注文点数からオーダー数を逆算して保持していたため、
 * それを使ってオーダー数を復元する。
 */
function migrateRecord(record: MeasurementRecord): MeasurementRecord {
  if (record.orders != null) return record
  const aoq = record.avgOrderQuantity
  const orders =
    aoq != null && Number.isFinite(aoq) && aoq > 0 && Number.isFinite(record.quantity)
      ? Math.round(record.quantity / aoq)
      : null
  return { ...record, orders }
}

export function loadRecords(): MeasurementRecord[] {
  if (!isClient()) return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(migrateRecord)
  } catch {
    return []
  }
}

export function saveRecords(records: MeasurementRecord[]): boolean {
  if (!isClient()) return false
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

export function removeRecord(id: string): boolean {
  const records = loadRecords()
  const filtered = records.filter((r) => r.id !== id)
  return saveRecords(filtered)
}
