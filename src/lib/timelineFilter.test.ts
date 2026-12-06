import { describe, expect, it } from 'vitest'
import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { TimelineEntry } from './timeline'
import { filterTimeline } from './timelineFilter'

function fuelEntry(id: string, date: string): TimelineEntry {
  const record: FuelRecord = {
    id,
    vehicleId: 'v1',
    date,
    odometerKm: 1000,
    liters: 10,
    pricePerLiter: 40,
    totalPrice: 400,
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
    createdAt: '',
  }
  return { type: 'fuel', id, date, createdAt: '', record }
}

function expenseEntry(id: string, date: string): TimelineEntry {
  const record: ExpenseRecord = {
    id,
    vehicleId: 'v1',
    date,
    category: 'insurance',
    amount: 100,
    note: '',
    createdAt: '',
  }
  return { type: 'expense', id, date, createdAt: '', record }
}

const entries = [
  fuelEntry('f1', '2026-03-01'),
  expenseEntry('e1', '2026-02-01'),
  fuelEntry('f2', '2025-12-01'),
]

const texts: Record<string, string> = {
  f1: 'Tankování Shell Brno',
  e1: 'Pojištění roční',
  f2: 'Tankování OMV Ostrava',
}

function search(filters: Partial<{ query: string; types: ('fuel' | 'expense')[]; year: number | null }>) {
  return filterTimeline(
    entries,
    { query: '', types: [], year: null, ...filters },
    (entry) => texts[entry.id] ?? '',
  ).map((entry) => entry.id)
}

describe('filterTimeline', () => {
  it('returns everything when no filter is set', () => {
    expect(search({})).toEqual(['f1', 'e1', 'f2'])
    expect(search({ query: '   ' })).toEqual(['f1', 'e1', 'f2'])
  })

  it('filters by entry type', () => {
    expect(search({ types: ['expense'] })).toEqual(['e1'])
  })

  it('filters by year', () => {
    expect(search({ year: 2025 })).toEqual(['f2'])
  })

  it('ignores diacritics and letter case in the search', () => {
    expect(search({ query: 'POJISTENI' })).toEqual(['e1'])
  })

  it('requires all words of the query to match', () => {
    expect(search({ query: 'tankovani brno' })).toEqual(['f1'])
    expect(search({ query: 'tankovani praha' })).toEqual([])
  })
})