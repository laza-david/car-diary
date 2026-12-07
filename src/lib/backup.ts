import type { Deadline } from '../types/deadline'
import type { ExpenseRecord } from '../types/expense'
import type { FuelRecord } from '../types/fuel'
import type { MaintenanceRecord, ServicePart } from '../types/maintenance'
import type { PartInterval } from '../types/partInterval'
import type { Vehicle } from '../types/vehicle'

const BACKUP_APP = 'car-diary'
const BACKUP_VERSION = 1

// Everything the app stores
export type BackupData = {
  vehicles: Vehicle[]
  activeVehicleId: string | null
  fuelRecords: FuelRecord[]
  maintenanceRecords: MaintenanceRecord[]
  customParts: ServicePart[]
  partIntervals: PartInterval[]
  expenseRecords: ExpenseRecord[]
  deadlines: Deadline[]
}

export type BackupFile = {
  app: typeof BACKUP_APP
  version: typeof BACKUP_VERSION
  exportedAt: string
  data: BackupData
}

export type ParseResult = { ok: true; data: BackupData } | { ok: false; error: string }

export function createBackup(data: BackupData, now: Date): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), data }
}

type FieldType = 'string' | 'number' | 'boolean' | 'number|null' | 'string[]'
type Schema = Record<string, FieldType>

// Which fields every record must have, and of what type
const vehicleSchema: Schema = {
  id: 'string',
  make: 'string',
  model: 'string',
  generation: 'string',
  year: 'number|null',
  engine: 'string',
  fuelType: 'string',
  transmission: 'string',
  registrationNumber: 'string',
  vin: 'string',
  purchaseDate: 'string',
  purchasePrice: 'number|null',
  startOdometerKm: 'number|null',
  createdAt: 'string',
}

const fuelSchema: Schema = {
  id: 'string',
  vehicleId: 'string',
  date: 'string',
  odometerKm: 'number',
  liters: 'number',
  pricePerLiter: 'number',
  totalPrice: 'number',
  station: 'string',
  isFullTank: 'boolean',
  missedPreviousFill: 'boolean',
  createdAt: 'string',
}

const maintenanceSchema: Schema = {
  id: 'string',
  vehicleId: 'string',
  date: 'string',
  odometerKm: 'number',
  category: 'string',
  partIds: 'string[]',
  description: 'string',
  totalPrice: 'number|null',
  provider: 'string',
  createdAt: 'string',
}

const customPartSchema: Schema = {
  id: 'string',
  name: 'string',
  isCustom: 'boolean',
}

const partIntervalSchema: Schema = {
  vehicleId: 'string',
  partId: 'string',
  intervalKm: 'number|null',
  intervalMonths: 'number|null',
}

const expenseSchema: Schema = {
  id: 'string',
  vehicleId: 'string',
  date: 'string',
  category: 'string',
  amount: 'number',
  note: 'string',
  createdAt: 'string',
}

const deadlineSchema: Schema = {
  id: 'string',
  vehicleId: 'string',
  title: 'string',
  kind: 'string',
  dueDate: 'string',
  repeatMonths: 'number|null',
  note: 'string',
  completed: 'boolean',
  completedDates: 'string[]',
  createdAt: 'string',
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value)
}

function hasType(value: unknown, type: FieldType): boolean {
  switch (type) {
    case 'string':
      return typeof value === 'string'
    case 'number':
      return isFiniteNumber(value)
    case 'boolean':
      return typeof value === 'boolean'
    case 'number|null':
      return value === null || isFiniteNumber(value)
    case 'string[]':
      return Array.isArray(value) && value.every((item) => typeof item === 'string')
  }
}

function matchesSchema(value: unknown, schema: Schema): boolean {
  if (!isObject(value)) return false
  return Object.entries(schema).every(([key, type]) => hasType(value[key], type))
}

function fail(error: string): ParseResult {
  return { ok: false, error }
}

// Reads the text of a backup file and checks it before anything is used.
// Nothing is written anywhere here, the caller decides what to do with valid data.
export function parseBackup(text: string): ParseResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return fail('Soubor není platný soubor zálohy (nepodařilo se ho přečíst).')
  }

  if (!isObject(parsed) || parsed.app !== BACKUP_APP) {
    return fail('Tohle není záloha aplikace Car Diary.')
  }
  if (parsed.version !== BACKUP_VERSION) {
    return fail('Záloha je z jiné verze aplikace a nelze ji načíst.')
  }
  const data = parsed.data
  if (!isObject(data)) {
    return fail('V záloze chybí data.')
  }
  if (data.activeVehicleId !== null && typeof data.activeVehicleId !== 'string') {
    return fail('Záloha obsahuje chybná data (aktivní auto).')
  }

  const sections: [string, string, Schema][] = [
    ['vehicles', 'auta', vehicleSchema],
    ['fuelRecords', 'tankování', fuelSchema],
    ['maintenanceRecords', 'servis', maintenanceSchema],
    ['customParts', 'vlastní díly', customPartSchema],
    ['partIntervals', 'intervaly dílů', partIntervalSchema],
    ['expenseRecords', 'výdaje', expenseSchema],
    ['deadlines', 'termíny', deadlineSchema],
  ]
  for (const [key, label, schema] of sections) {
    const value = data[key]
    if (!Array.isArray(value) || !value.every((item) => matchesSchema(item, schema))) {
      return fail(`Záloha obsahuje chybná data v části „${label}“.`)
    }
  }

  return { ok: true, data: data as BackupData }
}