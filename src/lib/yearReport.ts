import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord } from '../types/maintenance'
import {
  buildCostItems,
  calculateCostPerKm,
  calculateYearStats,
  type YearStats,
} from './expenseStats'
import { calculateAverageConsumption, calculateFuelStats } from './fuelConsumption'
import { calculateTrackedDistanceKm } from './trackedDistance'

export type YearReport = {
  year: number
  costs: YearStats
  fuelLiters: number
  // Consumption of the intervals that were closed (full tank) during the year
  averageConsumption: number | null
  // Distance between the lowest and highest odometer reading written down during the year
  distanceKm: number | null
  costPerKm: number | null
  // Service visits and manual expenses of the year, oldest first
  maintenanceRecords: MaintenanceRecord[]
  expenseRecords: ExpenseRecord[]
}

type BuildParams = {
  vehicleId: string
  year: number
  today: Date
  fuelRecords: FuelRecord[]
  maintenanceRecords: MaintenanceRecord[]
  expenseRecords: ExpenseRecord[]
}

function inYear(date: string, year: number): boolean {
  return date.startsWith(`${year}-`)
}

export function buildYearReport({
  vehicleId,
  year,
  today,
  fuelRecords,
  maintenanceRecords,
  expenseRecords,
}: BuildParams): YearReport {
  const vehicleFuel = fuelRecords.filter((record) => record.vehicleId === vehicleId)
  const vehicleMaintenance = maintenanceRecords.filter((record) => record.vehicleId === vehicleId)
  const vehicleExpenses = expenseRecords.filter((record) => record.vehicleId === vehicleId)

  const fuelInYear = vehicleFuel.filter((record) => inYear(record.date, year))
  const maintenanceInYear = vehicleMaintenance
    .filter((record) => inYear(record.date, year))
    .sort((a, b) => a.date.localeCompare(b.date) || a.odometerKm - b.odometerKm)
  const expensesInYear = vehicleExpenses
    .filter((record) => inYear(record.date, year))
    .sort((a, b) => a.date.localeCompare(b.date))

  // Consumption needs the earlier refuels too, so it is calculated from all of them
  const intervalsInYear = calculateFuelStats(vehicleFuel).filter((item) =>
    inYear(item.record.date, year),
  )

  const costItems = buildCostItems({
    vehicleId,
    fuelRecords,
    maintenanceRecords,
    expenseRecords,
  })
  const costs = calculateYearStats(costItems, year, today)

  const distanceKm = calculateTrackedDistanceKm([
    ...fuelInYear.map((record) => record.odometerKm),
    ...maintenanceInYear.map((record) => record.odometerKm),
  ])

  return {
    year,
    costs,
    fuelLiters: fuelInYear.reduce((sum, record) => sum + record.liters, 0),
    averageConsumption: calculateAverageConsumption(intervalsInYear),
    distanceKm,
    costPerKm: calculateCostPerKm(costs.total, distanceKm),
    maintenanceRecords: maintenanceInYear,
    expenseRecords: expensesInYear,
  }
}