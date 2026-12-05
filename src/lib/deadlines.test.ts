import { describe, expect, it } from 'vitest'
import type { Deadline } from '../types/deadline'
import {
  addMonthsToDate,
  buildReminderItems,
  completeDeadline,
  daysUntil,
  getDeadlineLevel,
} from './deadlines'
import type { PartStatus, PartStatusLevel } from './partStatus'

// 15 June 2026
const today = new Date(2026, 5, 15)

function makeDeadline(id: string, dueDate: string, overrides: Partial<Deadline> = {}): Deadline {
  return {
    id,
    vehicleId: 'v1',
    title: id,
    kind: 'other',
    dueDate,
    repeatMonths: null,
    note: '',
    completed: false,
    completedDates: [],
    createdAt: '',
    ...overrides,
  }
}

function makeStatus(partId: string, level: PartStatusLevel): PartStatus {
  return {
    part: { id: partId, name: partId, isCustom: false },
    level,
    lastDate: null,
    lastOdometerKm: null,
    kmSinceLast: null,
    monthsSinceLast: null,
    intervalKm: null,
    intervalMonths: null,
    kmRemaining: null,
    monthsRemaining: null,
  }
}

describe('addMonthsToDate', () => {
  it('adds months, also across a year boundary', () => {
    expect(addMonthsToDate('2026-01-15', 12)).toBe('2027-01-15')
    expect(addMonthsToDate('2026-11-10', 3)).toBe('2027-02-10')
  })

  it('moves to the last day of a shorter month', () => {
    expect(addMonthsToDate('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonthsToDate('2024-01-31', 1)).toBe('2024-02-29')
  })
})

describe('daysUntil', () => {
  it('counts days to the due date', () => {
    expect(daysUntil('2026-06-20', today)).toBe(5)
    expect(daysUntil('2026-06-15', today)).toBe(0)
    expect(daysUntil('2026-06-10', today)).toBe(-5)
  })
})

describe('getDeadlineLevel', () => {
  it('is overdue in the past, soon within 30 days, otherwise ok', () => {
    expect(getDeadlineLevel(-1)).toBe('overdue')
    expect(getDeadlineLevel(0)).toBe('soon')
    expect(getDeadlineLevel(30)).toBe('soon')
    expect(getDeadlineLevel(31)).toBe('ok')
  })
})

describe('completeDeadline', () => {
  it('marks a one-time deadline as completed', () => {
    const result = completeDeadline(makeDeadline('a', '2026-06-20'), '2026-06-15')
    expect(result.completed).toBe(true)
    expect(result.dueDate).toBe('2026-06-20')
    expect(result.completedDates).toEqual(['2026-06-15'])
  })

  it('moves a repeating deadline forward from its original date', () => {
    const deadline = makeDeadline('a', '2026-06-20', { repeatMonths: 12 })
    const result = completeDeadline(deadline, '2026-06-15')
    expect(result.completed).toBe(false)
    expect(result.dueDate).toBe('2027-06-20')
  })

  it('keeps moving a very late deadline until it lies after the day it was done', () => {
    const deadline = makeDeadline('a', '2024-12-10', { repeatMonths: 12 })
    const result = completeDeadline(deadline, '2026-06-15')
    expect(result.dueDate).toBe('2026-12-10')
  })
})

describe('buildReminderItems', () => {
  const deadlines = [
    makeDeadline('a', '2026-06-10'), // overdue
    makeDeadline('b', '2026-07-01'), // soon
    makeDeadline('c', '2027-01-01'), // ok
    makeDeadline('d', '2026-06-10', { vehicleId: 'v2' }),
    makeDeadline('e', '2026-06-01', { completed: true }),
  ]
  const partStatuses = [
    makeStatus('plugs', 'overdue'),
    makeStatus('oil', 'ok'),
    makeStatus('belt', 'never'),
    makeStatus('brakes', 'soon'),
  ]
  const items = buildReminderItems({ deadlines, partStatuses, vehicleId: 'v1', today })

  function idOf(item: (typeof items)[number]): string {
    return item.type === 'deadline' ? item.deadline.id : item.status.part.id
  }

  it('sorts the most urgent first, date deadlines before parts', () => {
    expect(items.map(idOf)).toEqual(['a', 'plugs', 'b', 'brakes', 'c'])
  })

  it('hides completed deadlines, other vehicles and parts that are fine', () => {
    const ids = items.map(idOf)
    for (const hidden of ['d', 'e', 'oil', 'belt']) {
      expect(ids).not.toContain(hidden)
    }
  })
})