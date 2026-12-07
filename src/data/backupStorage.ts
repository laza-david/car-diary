import type { BackupData } from '../lib/backup'
import { loadDeadlines, saveDeadlines } from './deadlineStorage'
import { loadExpenseRecords, saveExpenseRecords } from './expenseStorage'
import { loadFuelRecords, saveFuelRecords } from './fuelStorage'
import {
  loadCustomParts,
  loadMaintenanceRecords,
  saveCustomParts,
  saveMaintenanceRecords,
} from './maintenanceStorage'
import { loadPartIntervals, savePartIntervals } from './partIntervalStorage'
import {
  loadActiveVehicleId,
  loadVehicles,
  saveActiveVehicleId,
  saveVehicles,
} from './vehicleStorage'

export function readAllData(): BackupData {
  return {
    vehicles: loadVehicles(),
    activeVehicleId: loadActiveVehicleId(),
    fuelRecords: loadFuelRecords(),
    maintenanceRecords: loadMaintenanceRecords(),
    customParts: loadCustomParts(),
    partIntervals: loadPartIntervals(),
    expenseRecords: loadExpenseRecords(),
    deadlines: loadDeadlines(),
  }
}

// Replaces everything the app has stored with the given data
export function writeAllData(data: BackupData): void {
  saveVehicles(data.vehicles)
  saveActiveVehicleId(data.activeVehicleId)
  saveFuelRecords(data.fuelRecords)
  saveMaintenanceRecords(data.maintenanceRecords)
  saveCustomParts(data.customParts)
  savePartIntervals(data.partIntervals)
  saveExpenseRecords(data.expenseRecords)
  saveDeadlines(data.deadlines)
}