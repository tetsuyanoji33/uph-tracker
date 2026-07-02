import AsyncStorage from '@react-native-async-storage/async-storage'
import type { MeasurementRecord } from '../types'

const STORAGE_KEY = 'uph_records'

export async function loadRecords(): Promise<MeasurementRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export async function saveRecords(records: MeasurementRecord[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}
