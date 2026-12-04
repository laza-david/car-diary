import { describe, expect, it } from 'vitest'
import type { FuelRecord } from '../types/fuel'
import { calculateAverageConsumption, calculateFuelStats } from './fuelConsumption'

function makeRecord(
  id: string,
  odometerKm: number,
  liters: number,
  overrides: Partial<FuelRecord> = {},
): FuelRecord {
  return {
    id,
    vehicleId: 'v1',
    date: '2026-01-01',
    odometerKm,
    liters,
    pricePerLiter: 40,
    totalPrice: liters * 40,
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
    createdAt: '',
    ...overrides,
  }
}

function consumptionOf(records: FuelRecord[], id: string): number | null {
  const item = calculateFuelStats(records).find((entry) => entry.record.id === id)
  return item?.consumptionPer100Km ?? null
}

describe('calculateFuelStats', () => {
  it('calculates consumption between two full tanks', () => {
    const records = [makeRecord('a', 1000, 40), makeRecord('b', 1500, 30)]
    expect(consumptionOf(records, 'a')).toBeNull()
    expect(consumptionOf(records, 'b')).toBeCloseTo(6, 5)
  })

  it('adds litres of partial refuels to the interval', () => {
    const records = [
      makeRecord('a', 1000, 40),
      makeRecord('p', 1200, 10, { isFullTank: false }),
      makeRecord('b', 1500, 20),
    ]
    expect(consumptionOf(records, 'p')).toBeNull()
    expect(consumptionOf(records, 'b')).toBeCloseTo(6, 5)
  })

  it('ignores partial refuels before the first full tank', () => {
    const records = [
      makeRecord('p', 500, 10, { isFullTank: false }),
      makeRecord('a', 1000, 40),
      makeRecord('b', 1500, 30),
    ]
    expect(consumptionOf(records, 'a')).toBeNull()
    expect(consumptionOf(records, 'b')).toBeCloseTo(6, 5)
  })

  it('does not calculate across a missed refuel', () => {
    const records = [
      makeRecord('a', 1000, 40),
      makeRecord('b', 1500, 30, { missedPreviousFill: true }),
      makeRecord('c', 2000, 25),
    ]
    expect(consumptionOf(records, 'b')).toBeNull()
    expect(consumptionOf(records, 'c')).toBeCloseTo(5, 5)
  })

  it('returns no consumption when the odometer did not increase', () => {
    const records = [makeRecord('a', 1000, 40), makeRecord('b', 1000, 30)]
    expect(consumptionOf(records, 'b')).toBeNull()
  })

  it('sorts records by odometer regardless of input order', () => {
    const records = [makeRecord('b', 1500, 30), makeRecord('a', 1000, 40)]
    expect(consumptionOf(records, 'b')).toBeCloseTo(6, 5)
  })
})

describe('calculateAverageConsumption', () => {
  it('weights the average by distance', () => {
    const records = [
      makeRecord('a', 1000, 40),
      makeRecord('b', 1500, 30), // 500 km, 30 l -> 6.0
      makeRecord('c', 2500, 70), // 1000 km, 70 l -> 7.0
    ]
    const average = calculateAverageConsumption(calculateFuelStats(records))
    // (30 + 70) / 1500 * 100 = 6.667, a plain mean of 6.0 and 7.0 would give 6.5
    expect(average).toBeCloseTo(6.6667, 3)
  })

  it('returns null when no interval could be measured', () => {
    const records = [makeRecord('a', 1000, 40)]
    expect(calculateAverageConsumption(calculateFuelStats(records))).toBeNull()
  })
})