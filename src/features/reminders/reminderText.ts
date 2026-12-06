import type { ReminderLevel } from '../../lib/deadlines'
import { formatNumber } from '../../lib/format'
import type { PartStatus } from '../../lib/partStatus'

export const reminderLevelLabels: Record<ReminderLevel, string> = {
  overdue: 'Po termínu',
  soon: 'Brzy',
  ok: 'V pořádku',
}

export const reminderLevelClasses: Record<ReminderLevel, string> = {
  overdue: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  soon: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  ok: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
}

function pluralDays(count: number): string {
  if (count === 1) return 'den'
  if (count >= 2 && count <= 4) return 'dny'
  return 'dní'
}

export function describeDays(daysLeft: number): string {
  if (daysLeft === 0) return 'Termín je dnes'
  if (daysLeft > 0) return `Za ${daysLeft} ${pluralDays(daysLeft)}`
  return `Po termínu o ${-daysLeft} ${pluralDays(-daysLeft)}`
}

export function describePartRemaining(status: PartStatus): string {
  const texts: string[] = []
  if (status.kmRemaining !== null) {
    texts.push(
      status.kmRemaining >= 0
        ? `Zbývá ${formatNumber(status.kmRemaining, 0)} km`
        : `Po termínu o ${formatNumber(-status.kmRemaining, 0)} km`,
    )
  }
  if (status.monthsRemaining !== null) {
    texts.push(
      status.monthsRemaining >= 0
        ? `Zbývá ${status.monthsRemaining} měs.`
        : `Po termínu o ${-status.monthsRemaining} měs.`,
    )
  }
  return texts.join(' · ')
}