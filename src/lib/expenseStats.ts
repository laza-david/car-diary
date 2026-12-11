import type { ExpenseCategory, ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'

// Every cost belongs to one group: fuel, service, or one of the manual expense categories
export type CostGroup = 'fuel' | 'maintenance' | ExpenseCategory

export const ALL_COST_GROUPS: CostGroup[] = [
  'fuel',
  'maintenance',
  'insurance',
  'road-tax',
  'parking',
  'washing',
  'tolls',
  'accessories',
  'other',
]

export type CostItem = {
  // Date in the format YYYY-MM-DD
  date: string
  group: CostGroup
  amount: number
}

export type MonthlyCosts = {
  // 1 = January, 12 = December
  month: number
  fuel: number
  maintenance: number
  // All manual expenses together
  other: number
}

export type YearStats = {
  year: number
  total: number
  // Average per month, counted from the first month with a cost; null when there are no costs
  averagePerMonth: number | null
  monthly: MonthlyCosts[]
  byGroup: Record<CostGroup, number>
}

type BuildParams = {
  vehicleId: string
  fuelRecords: FuelRecord[]
  maintenanceRecords: MaintenanceRecord[]
  expenseRecords: ExpenseRecord[]
}

// Collects costs of one vehicle from all sources into one list.
// Service visits without a price are skipped, we never guess a price.
export function buildCostItems({
  vehicleId,
  fuelRecords,
  maintenanceRecords,
  expenseRecords,
}: BuildParams): CostItem[] {
  const items: CostItem[] = []

  for (const record of fuelRecords) {
    if (record.vehicleId === vehicleId) {
      items.push({ date: record.date, group: 'fuel', amount: record.totalPrice })
    }
  }
  for (const record of maintenanceRecords) {
    if (record.vehicleId === vehicleId && record.totalPrice !== null) {
      items.push({ date: record.date, group: 'maintenance', amount: record.totalPrice })
    }
  }
  for (const record of expenseRecords) {
    if (record.vehicleId === vehicleId) {
      items.push({ date: record.date, group: record.category, amount: record.amount })
    }
  }

  return items
}

function yearOf(date: string): number {
  return Number(date.slice(0, 4))
}

function monthOf(date: string): number {
  return Number(date.slice(5, 7))
}

// Years that have at least one cost, newest first
export function getAvailableYears(items: CostItem[]): number[] {
  const years = new Set(items.map((item) => yearOf(item.date)))
  return [...years].sort((a, b) => b - a)
}

export function calculateYearStats(items: CostItem[], year: number, today: Date): YearStats {
  const monthly: MonthlyCosts[] = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    fuel: 0,
    maintenance: 0,
    other: 0,
  }))
  const byGroup = Object.fromEntries(ALL_COST_GROUPS.map((group) => [group, 0])) as Record<
    CostGroup,
    number
  >
  let total = 0
  let firstMonth: number | null = null

  for (const item of items) {
    if (yearOf(item.date) !== year) continue
    const month = monthOf(item.date)
    const bucket = monthly[month - 1]
    if (!bucket) continue

    if (item.group === 'fuel') {
      bucket.fuel += item.amount
    } else if (item.group === 'maintenance') {
      bucket.maintenance += item.amount
    } else {
      bucket.other += item.amount
    }
    byGroup[item.group] += item.amount
    total += item.amount
    if (firstMonth === null || month < firstMonth) firstMonth = month
  }

  let averagePerMonth: number | null = null
  if (firstMonth !== null) {
    // The current year is counted only up to this month, older years up to December
    const lastMonth = year === today.getFullYear() ? today.getMonth() + 1 : 12
    const monthsCounted = Math.max(lastMonth - firstMonth + 1, 1)
    averagePerMonth = total / monthsCounted
  }

  return { year, total, averagePerMonth, monthly, byGroup }
}

export function calculateTotalCosts(items: CostItem[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0)
}

export function calculateCostPerKm(totalCost: number, distanceKm: number | null): number | null {
  if (distanceKm === null || distanceKm <= 0) return null
  return totalCost / distanceKm
}

// Sum of fuel costs only (used for the cost per kilometre)
export function calculateFuelCosts(items: CostItem[]): number {
  return calculateTotalCosts(items.filter((item) => item.group === 'fuel'))
}