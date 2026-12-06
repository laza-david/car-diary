import type { Deadline } from '../types/deadline'
import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'

// One line of the vehicle's history
export type TimelineEntry =
  | { type: 'fuel'; id: string; date: string; createdAt: string; record: FuelRecord }
  | { type: 'maintenance'; id: string; date: string; createdAt: string; record: MaintenanceRecord }
  | { type: 'expense'; id: string; date: string; createdAt: string; record: ExpenseRecord }
  | { type: 'deadline-done'; id: string; date: string; createdAt: string; deadline: Deadline }

type BuildParams = {
  vehicleId: string
  fuelRecords: FuelRecord[]
  maintenanceRecords: MaintenanceRecord[]
  expenseRecords: ExpenseRecord[]
  deadlines: Deadline[]
}

// Everything that happened to one vehicle in one list, newest first
export function buildTimeline({
  vehicleId,
  fuelRecords,
  maintenanceRecords,
  expenseRecords,
  deadlines,
}: BuildParams): TimelineEntry[] {
  const entries: TimelineEntry[] = []

  for (const record of fuelRecords) {
    if (record.vehicleId === vehicleId) {
      entries.push({ type: 'fuel', id: record.id, date: record.date, createdAt: record.createdAt, record })
    }
  }
  for (const record of maintenanceRecords) {
    if (record.vehicleId === vehicleId) {
      entries.push({
        type: 'maintenance',
        id: record.id,
        date: record.date,
        createdAt: record.createdAt,
        record,
      })
    }
  }
  for (const record of expenseRecords) {
    if (record.vehicleId === vehicleId) {
      entries.push({ type: 'expense', id: record.id, date: record.date, createdAt: record.createdAt, record })
    }
  }
  // Every time a deadline was marked as done is its own entry
  for (const deadline of deadlines) {
    if (deadline.vehicleId !== vehicleId) continue
    deadline.completedDates.forEach((date, index) => {
      entries.push({
        type: 'deadline-done',
        id: `${deadline.id}-done-${index}`,
        date,
        createdAt: deadline.createdAt,
        deadline,
      })
    })
  }

  // Newest date first; on the same day the record created later comes first
  return entries.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  )
}