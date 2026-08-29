import { useState, useCallback } from 'react'
import type { MeasurementRecord } from '../types'
import * as recordService from '../services/recordService'
import { filterToday } from '../lib/time'

export function useRecords() {
  // localStorage の読み出しは同期的なので初期化時に一度だけ行う
  const [records, setRecords] = useState<MeasurementRecord[]>(() => recordService.getRecords())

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
