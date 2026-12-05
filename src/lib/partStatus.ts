import type { MaintenanceRecord, ServicePart } from '../types/maintenance'
import type { PartInterval } from '../types/partInterval'

export type PartStatusLevel = 'never' | 'no-interval' | 'ok' | 'soon' | 'overdue'

export type PartStatus = {
  part: ServicePart
  level: PartStatusLevel
  lastDate: string | null
  lastOdometerKm: number | null
  kmSinceLast: number | null
  monthsSinceLast: number | null
  intervalKm: number | null
  intervalMonths: number | null
  // Negative number means the part is overdue by that much
  kmRemaining: number | null
  monthsRemaining: number | null
}

// A part is marked "soon" when 10 % of the km interval or 1 month (or less) is left
const SOON_KM_FRACTION = 0.1
const SOON_MONTHS = 1

// Most urgent first
const LEVEL_ORDER: Record<PartStatusLevel, number> = {
  overdue: 0,
  soon: 1,
  ok: 2,
  'no-interval': 3,
  never: 4,
}

// Whole months between a date like "2025-01-10" and today
function wholeMonthsBetween(fromDate: string, today: Date): number {
  const [year, month, day] = fromDate.split('-').map(Number)
  let months = (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month)
  if (today.getDate() < day) months -= 1
  return Math.max(months, 0)
}

function isNewer(a: MaintenanceRecord, b: MaintenanceRecord): boolean {
  return a.date > b.date || (a.date === b.date && a.odometerKm > b.odometerKm)
}

type CalculateParams = {
  parts: ServicePart[]
  records: MaintenanceRecord[]
  intervals: PartInterval[]
  vehicleId: string
  currentOdometerKm: number | null
  today: Date
}

export function calculatePartStatuses({
  parts,
  records,
  intervals,
  vehicleId,
  currentOdometerKm,
  today,
}: CalculateParams): PartStatus[] {
  const vehicleRecords = records.filter((record) => record.vehicleId === vehicleId)

  const statuses = parts.map((part): PartStatus => {
    const interval = intervals.find(
      (item) => item.vehicleId === vehicleId && item.partId === part.id,
    )
    const intervalKm = interval?.intervalKm ?? null
    const intervalMonths = interval?.intervalMonths ?? null

    const last = vehicleRecords
      .filter((record) => record.partIds.includes(part.id))
      .reduce<MaintenanceRecord | null>(
        (best, record) => (best === null || isNewer(record, best) ? record : best),
        null,
      )

    if (last === null) {
      return {
        part,
        level: 'never',
        lastDate: null,
        lastOdometerKm: null,
        kmSinceLast: null,
        monthsSinceLast: null,
        intervalKm,
        intervalMonths,
        kmRemaining: null,
        monthsRemaining: null,
      }
    }

    const kmSinceLast =
      currentOdometerKm === null ? null : Math.max(currentOdometerKm - last.odometerKm, 0)
    const monthsSinceLast = wholeMonthsBetween(last.date, today)
    const kmRemaining =
      intervalKm !== null && kmSinceLast !== null ? intervalKm - kmSinceLast : null
    const monthsRemaining = intervalMonths !== null ? intervalMonths - monthsSinceLast : null

    let level: PartStatusLevel
    if (kmRemaining === null && monthsRemaining === null) {
      level = 'no-interval'
    } else if (
      (kmRemaining !== null && kmRemaining < 0) ||
      (monthsRemaining !== null && monthsRemaining < 0)
    ) {
      level = 'overdue'
    } else if (
      (kmRemaining !== null && intervalKm !== null && kmRemaining <= intervalKm * SOON_KM_FRACTION) ||
      (monthsRemaining !== null && monthsRemaining <= SOON_MONTHS)
    ) {
      level = 'soon'
    } else {
      level = 'ok'
    }

    return {
      part,
      level,
      lastDate: last.date,
      lastOdometerKm: last.odometerKm,
      kmSinceLast,
      monthsSinceLast,
      intervalKm,
      intervalMonths,
      kmRemaining,
      monthsRemaining,
    }
  })

  // Array.sort is stable, so parts with the same level keep their original order
  return statuses.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])
}