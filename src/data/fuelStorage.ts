import type { FuelRecord } from '../types/fuel'

const FUEL_RECORDS_KEY = 'car-diary:fuel-records'

export function loadFuelRecords(): FuelRecord[] {
  try {
    const raw = localStorage.getItem(FUEL_RECORDS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as FuelRecord[]) : []
  } catch {
    return []
  }
}

export function saveFuelRecords(records: FuelRecord[]): void {
  localStorage.setItem(FUEL_RECORDS_KEY, JSON.stringify(records))
}