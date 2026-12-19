import { describe, expect, it } from 'vitest'
import type { FuelRecord } from '../types/fuel'
import { calculateDrivingAverages, calculateFuelDistanceStats } from './fuelDistance'

function makeFuel(
  id: string,
  date: string,
  odometerKm: number,
  missedPreviousFill = false,
): FuelRecord {
  return {
    id,
    vehicleId: 'v1',
    date,
    odometerKm,
    liters: 40,
    pricePerLiter: 40,
    totalPrice: 1600,
    station: '',
    isFullTank: true,
    missedPreviousFill,
    createdAt: '',
  }
}

describe('calculateFuelDistanceStats', () => {
  it('measures the distance since the previous refuel and finds the longest one', () => {
    const stats = calculateFuelDistanceStats([
      makeFuel('c', '2026-01-20', 1950),
      makeFuel('a', '2026-01-01', 1000),
      makeFuel('b', '2026-01-10', 1500),
    ])
    expect(stats.kmSincePrevious.get('a')).toBeUndefined()
    expect(stats.kmSincePrevious.get('b')).toBe(500)
    expect(stats.kmSincePrevious.get('c')).toBe(450)
    expect(stats.longestTank).toEqual({ distanceKm: 500, date: '2026-01-10' })
  })

  it('skips a refuel after a forgotten one', () => {
    const stats = calculateFuelDistanceStats([
      makeFuel('a', '2026-01-01', 1000),
      makeFuel('b', '2026-01-10', 1800, true),
      makeFuel('c', '2026-01-20', 2200),
    ])
    expect(stats.kmSincePrevious.has('b')).toBe(false)
    expect(stats.kmSincePrevious.get('c')).toBe(400)
    expect(stats.longestTank).toEqual({ distanceKm: 400, date: '2026-01-20' })
  })

  it('returns nothing without records', () => {
    const stats = calculateFuelDistanceStats([])
    expect(stats.kmSincePrevious.size).toBe(0)
    expect(stats.longestTank).toBeNull()
  })
})

describe('calculateDrivingAverages', () => {
  it('averages the distance per day, month and year', () => {
    const averages = calculateDrivingAverages([
      makeFuel('a', '2026-01-01', 1000),
      makeFuel('b', '2026-01-11', 1500),
    ])
    expect(averages?.daysCovered).toBe(10)
    expect(averages?.perDay).toBeCloseTo(50, 5)
    expect(averages?.perMonth).toBeCloseTo(1520.83, 1)
    expect(averages?.perYear).toBeCloseTo(18250, 5)
  })

  it('returns null with one record or with all records on the same day', () => {
    expect(calculateDrivingAverages([makeFuel('a', '2026-01-01', 1000)])).toBeNull()
    expect(
      calculateDrivingAverages([
        makeFuel('a', '2026-01-01', 1000),
        makeFuel('b', '2026-01-01', 1200),
      ]),
    ).toBeNull()
  })
})