import { useState, useCallback, useEffect } from 'react'
import type { MeasurementRecord } from '../types'
import { loadRecords, saveRecords } from '../lib/storage'
import { filterToday } from '../lib/time'

export function useRecords() {
  const [records, setRecords] = useState<MeasurementRecord[]>([])

  useEffect(() => {
    setRecords(loadRecords())
  }, [])

  const todayRecords = filterToday(records)

  const addRecord = useCallback((record: MeasurementRecord): boolean => {
    const updated = [record, ...loadRecords()]
    const ok = saveRecords(updated)
    if (ok) {
      setRecords(updated)
    }
    return ok
  }, [])

  const deleteRecord = useCallback((id: string): boolean => {
    const current = loadRecords()
    const filtered = current.filter((r) => r.id !== id)
    const ok = saveRecords(filtered)
    if (ok) {
      setRecords(filtered)
    }
    return ok
  }, [])

  return { records, todayRecords, addRecord, deleteRecord }
}
