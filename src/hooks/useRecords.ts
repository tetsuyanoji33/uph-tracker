import { useState, useCallback, useEffect } from 'react'
import type { MeasurementRecord } from '../types'
import * as recordService from '../services/recordService'
import { filterToday } from '../lib/time'

export function useRecords() {
  const [records, setRecords] = useState<MeasurementRecord[]>([])

  useEffect(() => {
    setRecords(recordService.getRecords())
  }, [])

  const todayRecords = filterToday(records)

  const addRecord = useCallback((record: MeasurementRecord): boolean => {
    const ok = recordService.createRecord(record)
    if (ok) {
      setRecords(recordService.getRecords())
    }
    return ok
  }, [])

  const updateRecord = useCallback((record: MeasurementRecord): boolean => {
    const ok = recordService.updateRecord(record)
    if (ok) {
      setRecords(recordService.getRecords())
    }
    return ok
  }, [])

  const deleteRecord = useCallback((id: string): boolean => {
    const ok = recordService.deleteRecord(id)
    if (ok) {
      setRecords(recordService.getRecords())
    }
    return ok
  }, [])

  return { records, todayRecords, addRecord, updateRecord, deleteRecord }
}
