import { describe, expect, it } from 'vitest'
import type { MaintenanceRecord, ServicePart } from '../types/maintenance'
import type { PartInterval } from '../types/partInterval'
import { calculatePartStatuses, type PartStatus } from './partStatus'

// 15 June 2026
const today = new Date(2026, 5, 15)

const oil: ServicePart = { id: 'engine-oil', name: 'Oil', isCustom: false }
const plugs: ServicePart = { id: 'spark-plugs', name: 'Plugs', isCustom: false }

function makeRecord(
  id: string,
  date: string,
  odometerKm: number,
  partIds: string[],
  vehicleId = 'v1',
): MaintenanceRecord {
  return {
    id,
    vehicleId,
    date,
    odometerKm,
    category: 'maintenance',
    partIds,
    description: '',
    totalPrice: null,
    provider: '',
    createdAt: '',
  }
}

function makeInterval(
  partId: string,
  intervalKm: number | null,
  intervalMonths: number | null,
  vehicleId = 'v1',
): PartInterval {
  return { vehicleId, partId, intervalKm, intervalMonths }
}

function run(
  records: MaintenanceRecord[],
  intervals: PartInterval[] = [],
  currentOdometerKm: number | null = 60000,
): PartStatus[] {
  return calculatePartStatuses({
    parts: [oil, plugs],
    records,
    intervals,
    vehicleId: 'v1',
    currentOdometerKm,
    today,
  })
}

function find(statuses: PartStatus[], partId: string): PartStatus {
  return statuses.find((status) => status.part.id === partId) as PartStatus
}

describe('calculatePartStatuses', () => {
  it('marks a part without any record as never done', () => {
    const status = find(run([]), 'engine-oil')
    expect(status.level).toBe('never')
    expect(status.lastOdometerKm).toBeNull()
  })

  it('uses the newest record of a part', () => {
    const records = [
      makeRecord('a', '2025-01-01', 30000, ['engine-oil']),
      makeRecord('b', '2026-03-01', 50000, ['engine-oil']),
    ]
    const status = find(run(records), 'engine-oil')
    expect(status.lastDate).toBe('2026-03-01')
    expect(status.lastOdometerKm).toBe(50000)
  })

  it('calculates km driven since the last change', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'])]
    const status = find(run(records), 'engine-oil')
    expect(status.kmSinceLast).toBe(10000)
    expect(status.level).toBe('no-interval')
  })

  it('is ok when plenty of the interval is left', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'])]
    const status = find(run(records, [makeInterval('engine-oil', 15000, null)]), 'engine-oil')
    expect(status.level).toBe('ok')
    expect(status.kmRemaining).toBe(5000)
  })

  it('is soon when 10 percent of the km interval or less is left', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'])]
    const status = find(
      run(records, [makeInterval('engine-oil', 10000, null)], 59500),
      'engine-oil',
    )
    expect(status.kmRemaining).toBe(500)
    expect(status.level).toBe('soon')
  })

  it('is overdue when the km interval is exceeded', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'])]
    const status = find(run(records, [makeInterval('engine-oil', 8000, null)]), 'engine-oil')
    expect(status.kmRemaining).toBe(-2000)
    expect(status.level).toBe('overdue')
  })

  it('is overdue when the month interval is exceeded', () => {
    const records = [makeRecord('a', '2025-01-10', 50000, ['engine-oil'])]
    const status = find(run(records, [makeInterval('engine-oil', null, 12)]), 'engine-oil')
    expect(status.monthsSinceLast).toBe(17)
    expect(status.monthsRemaining).toBe(-5)
    expect(status.level).toBe('overdue')
  })

  it('ignores records of other vehicles', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'], 'v2')]
    expect(find(run(records), 'engine-oil').level).toBe('never')
  })

  it('ignores intervals of other vehicles', () => {
    const records = [makeRecord('a', '2026-03-01', 50000, ['engine-oil'])]
    const status = find(run(records, [makeInterval('engine-oil', 8000, null, 'v2')]), 'engine-oil')
    expect(status.level).toBe('no-interval')
  })

  it('sorts the most urgent parts first', () => {
    const records = [
      makeRecord('a', '2026-05-01', 59000, ['engine-oil']),
      makeRecord('b', '2020-01-01', 40000, ['spark-plugs']),
    ]
    const intervals = [makeInterval('spark-plugs', null, 12)]
    const statuses = run(records, intervals)
    expect(statuses[0].part.id).toBe('spark-plugs')
    expect(statuses[0].level).toBe('overdue')
  })
})