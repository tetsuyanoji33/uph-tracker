import type { MeasurementRecord } from '../types'
import { loadRecords, saveRecords } from '../lib/storage'
import { filterToday } from '../lib/time'

export function getRecords(): MeasurementRecord[] {
  return loadRecords()
}

export function getTodayRecords(): MeasurementRecord[] {
  return filterToday(loadRecords())
}

export function createRecord(record: MeasurementRecord): boolean {
  const updated = [record, ...loadRecords()]
  return saveRecords(updated)
}

export function updateRecord(record: MeasurementRecord): boolean {
  const current = loadRecords()
  const index = current.findIndex((r) => r.id === record.id)
  if (index === -1) return false
  const updated = [...current]
  updated[index] = record
  return saveRecords(updated)
}

export function deleteRecord(id: string): boolean {
  const current = loadRecords()
  const filtered = current.filter((r) => r.id !== id)
  return saveRecords(filtered)
}
