import type { MeasurementRecord } from '../types'

const STORAGE_KEY = 'uph_records'

function isClient(): boolean {
  return typeof window !== 'undefined'
}

export function loadRecords(): MeasurementRecord[] {
  if (!isClient()) return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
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
