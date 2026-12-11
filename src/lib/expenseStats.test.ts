import { describe, expect, it } from 'vitest'
import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'
import {
  buildCostItems,
  calculateCostPerKm,
  calculateFuelCosts,
  calculateYearStats,
  getAvailableYears,
  type CostItem,
} from './expenseStats'

// 15 June 2026
const today = new Date(2026, 5, 15)

function makeFuel(date: string, totalPrice: number, vehicleId = 'v1'): FuelRecord {
  return {
    id: `fuel-${date}`,
    vehicleId,
    date,
    odometerKm: 1000,
    liters: 10,
    pricePerLiter: 40,
    totalPrice,
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
    createdAt: '',
  }
}

function makeMaintenance(date: string, totalPrice: number | null): MaintenanceRecord {
  return {
    id: `maint-${date}`,
    vehicleId: 'v1',
    date,
    odometerKm: 1000,
    category: 'maintenance',
    partIds: [],
    description: 'x',
    totalPrice,
    provider: '',
    createdAt: '',
  }
}

function makeExpense(date: string, amount: number): ExpenseRecord {
  return {
    id: `exp-${date}`,
    vehicleId: 'v1',
    date,
    category: 'insurance',
    amount,
    note: '',
    createdAt: '',
  }
}

describe('buildCostItems', () => {
  it('collects costs of one vehicle and skips service visits without a price', () => {
    const items = buildCostItems({
      vehicleId: 'v1',
      fuelRecords: [makeFuel('2026-03-01', 1000), makeFuel('2026-03-02', 900, 'v2')],
      maintenanceRecords: [makeMaintenance('2026-03-05', 3000), makeMaintenance('2026-03-06', null)],
      expenseRecords: [makeExpense('2026-03-07', 500)],
    })
    expect(items).toEqual([
      { date: '2026-03-01', group: 'fuel', amount: 1000 },
      { date: '2026-03-05', group: 'maintenance', amount: 3000 },
      { date: '2026-03-07', group: 'insurance', amount: 500 },
    ])
  })
})

describe('calculateYearStats', () => {
  it('sums costs by month and by group and ignores other years', () => {
    const items: CostItem[] = [
      { date: '2026-03-10', group: 'fuel', amount: 1000 },
      { date: '2026-03-20', group: 'maintenance', amount: 3000 },
      { date: '2026-04-01', group: 'insurance', amount: 500 },
      { date: '2025-12-31', group: 'fuel', amount: 999 },
    ]
    const stats = calculateYearStats(items, 2026, today)
    expect(stats.total).toBe(4500)
    expect(stats.monthly[2]).toEqual({ month: 3, fuel: 1000, maintenance: 3000, other: 0 })
    expect(stats.monthly[3]).toEqual({ month: 4, fuel: 0, maintenance: 0, other: 500 })
    expect(stats.byGroup.fuel).toBe(1000)
    expect(stats.byGroup.insurance).toBe(500)
  })

  it('averages an older year from its first month to December', () => {
    const items: CostItem[] = [
      { date: '2025-03-10', group: 'fuel', amount: 1000 },
      { date: '2025-05-10', group: 'fuel', amount: 1000 },
    ]
    // March to December = 10 months
    expect(calculateYearStats(items, 2025, today).averagePerMonth).toBe(200)
  })

  it('averages the current year only up to the current month', () => {
    const items: CostItem[] = [{ date: '2026-03-10', group: 'fuel', amount: 4000 }]
    // March to June = 4 months
    expect(calculateYearStats(items, 2026, today).averagePerMonth).toBe(1000)
  })

  it('returns no average when the year has no costs', () => {
    const stats = calculateYearStats([], 2026, today)
    expect(stats.total).toBe(0)
    expect(stats.averagePerMonth).toBeNull()
  })
})

describe('getAvailableYears', () => {
  it('returns each year once, newest first', () => {
    const items: CostItem[] = [
      { date: '2024-05-01', group: 'fuel', amount: 1 },
      { date: '2026-01-01', group: 'fuel', amount: 1 },
      { date: '2024-09-01', group: 'fuel', amount: 1 },
    ]
    expect(getAvailableYears(items)).toEqual([2026, 2024])
  })
})

describe('calculateCostPerKm', () => {
  it('divides the total cost by the distance', () => {
    expect(calculateCostPerKm(5000, 1000)).toBe(5)
  })

  it('returns null without a usable distance', () => {
    expect(calculateCostPerKm(5000, null)).toBeNull()
    expect(calculateCostPerKm(5000, 0)).toBeNull()
  })
})

describe('calculateFuelCosts', () => {
  it('sums only the fuel costs', () => {
    const items: CostItem[] = [
      { date: '2026-03-01', group: 'fuel', amount: 1000 },
      { date: '2026-03-02', group: 'fuel', amount: 500 },
      { date: '2026-03-05', group: 'maintenance', amount: 3000 },
      { date: '2026-03-07', group: 'insurance', amount: 500 },
    ]
    expect(calculateFuelCosts(items)).toBe(1500)
  })
})