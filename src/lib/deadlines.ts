import type { Deadline } from '../types/deadline'
import type { PartStatus } from './partStatus'

export type ReminderLevel = 'overdue' | 'soon' | 'ok'

export type ReminderItem =
  | { type: 'deadline'; level: ReminderLevel; daysLeft: number; deadline: Deadline }
  | { type: 'part'; level: 'overdue' | 'soon'; status: PartStatus }

// A date deadline is "soon" when this many days or fewer are left
const SOON_DAYS = 30

const LEVEL_ORDER: Record<ReminderLevel, number> = { overdue: 0, soon: 1, ok: 2 }

// Adds months to a date like "2026-01-31". A day that does not exist in the
// target month moves to the last day of that month ("2026-02-28").
export function addMonthsToDate(date: string, months: number): string {
  const [year, month, day] = date.split('-').map(Number)
  const totalMonths = year * 12 + (month - 1) + months
  const newYear = Math.floor(totalMonths / 12)
  const newMonth = totalMonths % 12
  const lastDayOfMonth = new Date(Date.UTC(newYear, newMonth + 1, 0)).getUTCDate()
  const newDay = Math.min(day, lastDayOfMonth)
  return `${newYear}-${String(newMonth + 1).padStart(2, '0')}-${String(newDay).padStart(2, '0')}`
}

// Number of days from today to the due date (negative when the date has passed)
export function daysUntil(dueDate: string, today: Date): number {
  const [year, month, day] = dueDate.split('-').map(Number)
  const due = Date.UTC(year, month - 1, day)
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((due - now) / 86400000)
}

export function getDeadlineLevel(daysLeft: number): ReminderLevel {
  if (daysLeft < 0) return 'overdue'
  if (daysLeft <= SOON_DAYS) return 'soon'
  return 'ok'
}

// Marks a deadline as done on the given date.
// Repeating deadlines move forward, one-time deadlines become completed.
export function completeDeadline(deadline: Deadline, doneDate: string): Deadline {
  const completedDates = [...deadline.completedDates, doneDate]

  if (deadline.repeatMonths === null || deadline.repeatMonths <= 0) {
    return { ...deadline, completed: true, completedDates }
  }

  let dueDate = addMonthsToDate(deadline.dueDate, deadline.repeatMonths)
  // When it was done very late, keep moving forward until the new date lies after the day it was done
  while (dueDate <= doneDate) {
    dueDate = addMonthsToDate(dueDate, deadline.repeatMonths)
  }
  return { ...deadline, dueDate, completedDates }
}

type BuildParams = {
  deadlines: Deadline[]
  // Statuses of the parts of the same vehicle
  partStatuses: PartStatus[]
  vehicleId: string
  today: Date
}

// One list for the Reminders page: open date deadlines of the vehicle plus
// parts that are soon or overdue. The most urgent items come first.
export function buildReminderItems({
  deadlines,
  partStatuses,
  vehicleId,
  today,
}: BuildParams): ReminderItem[] {
  const items: ReminderItem[] = []

  for (const deadline of deadlines) {
    if (deadline.vehicleId !== vehicleId || deadline.completed) continue
    const daysLeft = daysUntil(deadline.dueDate, today)
    items.push({ type: 'deadline', level: getDeadlineLevel(daysLeft), daysLeft, deadline })
  }

  for (const status of partStatuses) {
    if (status.level === 'overdue' || status.level === 'soon') {
      items.push({ type: 'part', level: status.level, status })
    }
  }

  return items.sort((a, b) => {
    if (a.level !== b.level) return LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]
    // Within the same level, date deadlines come before parts
    if (a.type !== b.type) return a.type === 'deadline' ? -1 : 1
    if (a.type === 'deadline' && b.type === 'deadline') return a.daysLeft - b.daysLeft
    return 0
  })
}