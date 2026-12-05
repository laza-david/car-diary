import type { MaintenanceRecord, ServicePart } from '../types/maintenance'

const RECORDS_KEY = 'car-diary:maintenance-records'
const CUSTOM_PARTS_KEY = 'car-diary:custom-service-parts'

function loadArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

export function loadMaintenanceRecords(): MaintenanceRecord[] {
  return loadArray<MaintenanceRecord>(RECORDS_KEY)
}

export function saveMaintenanceRecords(records: MaintenanceRecord[]): void {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records))
}

export function loadCustomParts(): ServicePart[] {
  return loadArray<ServicePart>(CUSTOM_PARTS_KEY)
}

export function saveCustomParts(parts: ServicePart[]): void {
  localStorage.setItem(CUSTOM_PARTS_KEY, JSON.stringify(parts))
}