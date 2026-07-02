import { useState, useCallback, useEffect } from 'react'
import type { MeasurementRecord } from '../types'
import { loadRecords, saveRecords } from '../lib/storage'
import { filterToday } from '../lib/time'

export function useRecords() {
  const [records, setRecords] = useState<MeasurementRecord[]>([])

  useEffect(() => {
    let active = true
    loadRecords().then((r) => {
      if (active) setRecords(r)
    })
    return () => {
      active = false
    }
  }, [])

  const todayRecords = filterToday(records)

  const addRecord = useCallback(async (record: MeasurementRecord): Promise<boolean> => {
    const updated = [record, ...records]
    const ok = await saveRecords(updated)
    if (ok) setRecords(updated)
    return ok
  }, [records])

  const deleteRecord = useCallback(async (id: string): Promise<boolean> => {
    const filtered = records.filter((r) => r.id !== id)
    const ok = await saveRecords(filtered)
    if (ok) setRecords(filtered)
    return ok
  }, [records])

  return { records, todayRecords, addRecord, deleteRecord }
}
