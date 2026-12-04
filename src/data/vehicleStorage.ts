import type { Vehicle } from '../types/vehicle'

const VEHICLES_KEY = 'car-diary:vehicles'
const ACTIVE_VEHICLE_KEY = 'car-diary:active-vehicle-id'

export function loadVehicles(): Vehicle[] {
  try {
    const raw = localStorage.getItem(VEHICLES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Vehicle[]) : []
  } catch {
    // Corrupted or unreadable data: start with an empty garage instead of crashing
    return []
  }
}

export function saveVehicles(vehicles: Vehicle[]): void {
  localStorage.setItem(VEHICLES_KEY, JSON.stringify(vehicles))
}

export function loadActiveVehicleId(): string | null {
  return localStorage.getItem(ACTIVE_VEHICLE_KEY)
}

export function saveActiveVehicleId(id: string | null): void {
  if (id) {
    localStorage.setItem(ACTIVE_VEHICLE_KEY, id)
  } else {
    localStorage.removeItem(ACTIVE_VEHICLE_KEY)
  }
}