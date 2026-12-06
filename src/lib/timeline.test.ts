import { describe, expect, it } from 'vitest'
import type { Deadline } from '../types/deadline'
import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'
import { buildTimeline } from './timeline'

function makeFuel(id: string, date: string, createdAt = '', vehicleId = 'v1'): FuelRecord {
  return {
    id,
    vehicleId,
    date,
    odometerKm: 1000,
    liters: 10,
    pricePerLiter: 40,
    totalPrice: 400,
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
    createdAt,
  }
}

function makeMaintenance(id: string, date: string): MaintenanceRecord {
  return {
    id,
    vehicleId: 'v1',
    date,
    odometerKm: 1000,
    category: 'maintenance',
    partIds: [],
    description: 'x',
    totalPrice: null,
    provider: '',
    createdAt: '',
  }
}

function makeExpense(id: string, date: string): ExpenseRecord {
  return {
    id,
    vehicleId: 'v1',
    date,
    category: 'insurance',
    amount: 100,
    note: '',
    createdAt: '',
  }
}

function makeDeadline(id: string, completedDates: string[]): Deadline {
  return {
    id,
    vehicleId: 'v1',
    title: id,
    kind: 'other',
    dueDate: '2026-01-01',
    repeatMonths: null,
    note: '',
    completed: false,
    completedDates,
    createdAt: '',
  }
}

describe('buildTimeline', () => {
  it('combines all sources of one vehicle, newest first', () => {
    const entries = buildTimeline({
      vehicleId: 'v1',
      fuelRecords: [makeFuel('f1', '2026-03-01'), makeFuel('f2', '2026-03-02', '', 'v2')],
      maintenanceRecords: [makeMaintenance('m1', '2026-03-05')],
      expenseRecords: [makeExpense('e1', '2026-02-10')],
      deadlines: [makeDeadline('d1', ['2026-04-01'])],
    })
    expect(entries.map((entry) => entry.type)).toEqual([
      'deadline-done',
      'maintenance',
      'fuel',
      'expense',
    ])
  })

  it('adds one entry for each time a deadline was done', () => {
    const entries = buildTimeline({
      vehicleId: 'v1',
      fuelRecords: [],
      maintenanceRecords: [],
      expenseRecords: [],
      deadlines: [makeDeadline('d1', ['2025-04-01', '2026-04-01'])],
    })
    expect(entries).toHaveLength(2)
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(2)
  })

  it('puts the record created later first when the date is the same', () => {
    const entries = buildTimeline({
      vehicleId: 'v1',
      fuelRecords: [
        makeFuel('a', '2026-03-01', '2026-03-01T08:00:00Z'),
        makeFuel('b', '2026-03-01', '2026-03-01T18:00:00Z'),
      ],
      maintenanceRecords: [],
      expenseRecords: [],
      deadlines: [],
    })
    expect(entries.map((entry) => entry.id)).toEqual(['b', 'a'])
  })
})