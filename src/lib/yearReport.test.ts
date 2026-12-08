import { describe, expect, it } from 'vitest'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'
import { buildYearReport } from './yearReport'

// 15 June 2026
const today = new Date(2026, 5, 15)

function makeFuel(
  id: string,
  date: string,
  odometerKm: number,
  liters: number,
  totalPrice = liters * 40,
  vehicleId = 'v1',
): FuelRecord {
  return {
    id,
    vehicleId,
    date,
    odometerKm,
    liters,
    pricePerLiter: 40,
    totalPrice,
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
    createdAt: '',
  }
}

function makeMaintenance(
  id: string,
  date: string,
  odometerKm: number,
  totalPrice: number | null = null,
): MaintenanceRecord {
  return {
    id,
    vehicleId: 'v1',
    date,
    odometerKm,
    category: 'maintenance',
    partIds: [],
    description: 'x',
    totalPrice,
    provider: '',
    createdAt: '',
  }
}

function report(year: number, fuel: FuelRecord[], maintenance: MaintenanceRecord[] = []) {
  return buildYearReport({
    vehicleId: 'v1',
    year,
    today,
    fuelRecords: fuel,
    maintenanceRecords: maintenance,
    expenseRecords: [],
  })
}

describe('buildYearReport', () => {
  it('counts litres only for the chosen year and vehicle', () => {
    const fuel = [
      makeFuel('a', '2026-02-01', 1000, 10),
      makeFuel('b', '2026-05-01', 1400, 20),
      makeFuel('c', '2025-12-01', 800, 40),
      makeFuel('d', '2026-03-01', 1200, 99, 3960, 'v2'),
    ]
    expect(report(2026, fuel).fuelLiters).toBe(30)
  })

  it('uses only the consumption intervals closed during the year', () => {
    const fuel = [
      makeFuel('r1', '2025-06-01', 500, 20),
      makeFuel('r2', '2025-12-01', 1000, 40), // 500 km, 40 l -> 8.0, closed in 2025
      makeFuel('r3', '2026-01-10', 1500, 30), // 500 km, 30 l -> 6.0, closed in 2026
    ]
    expect(report(2026, fuel).averageConsumption).toBeCloseTo(6, 5)
    expect(report(2025, fuel).averageConsumption).toBeCloseTo(8, 5)
  })

  it('calculates distance and cost per km from the readings of the year', () => {
    const fuel = [makeFuel('a', '2026-02-01', 1500, 10, 400)]
    const maintenance = [makeMaintenance('m', '2026-05-01', 2000, 600)]
    const result = report(2026, fuel, maintenance)
    expect(result.distanceKm).toBe(500)
    expect(result.costs.total).toBe(1000)
    expect(result.costPerKm).toBe(2)
  })

  it('lists service visits of the year, oldest first', () => {
    const maintenance = [
      makeMaintenance('m1', '2026-05-01', 2000),
      makeMaintenance('m2', '2026-02-01', 1500),
      makeMaintenance('m3', '2025-01-01', 900),
    ]
    const result = report(2026, [], maintenance)
    expect(result.maintenanceRecords.map((record) => record.id)).toEqual(['m2', 'm1'])
  })
})