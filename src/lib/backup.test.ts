import { describe, expect, it } from 'vitest'
import { createBackup, parseBackup, type BackupData } from './backup'

const now = new Date('2026-06-15T12:00:00Z')

const sample: BackupData = {
  vehicles: [
    {
      id: 'v1',
      make: 'Volkswagen',
      model: 'Golf',
      generation: 'VII',
      year: 2014,
      engine: '1.2 TSI',
      fuelType: 'petrol',
      transmission: 'manual',
      registrationNumber: '',
      vin: '',
      purchaseDate: '',
      purchasePrice: null,
      startOdometerKm: 60000,
      createdAt: '2026-01-01T00:00:00Z',
    },
  ],
  activeVehicleId: 'v1',
  fuelRecords: [
    {
      id: 'f1',
      vehicleId: 'v1',
      date: '2026-03-01',
      odometerKm: 61000,
      liters: 40,
      pricePerLiter: 40,
      totalPrice: 1600,
      station: '',
      isFullTank: true,
      missedPreviousFill: false,
      createdAt: '2026-03-01T08:00:00Z',
    },
  ],
  maintenanceRecords: [
    {
      id: 'm1',
      vehicleId: 'v1',
      date: '2026-03-05',
      odometerKm: 62000,
      category: 'maintenance',
      partIds: ['engine-oil'],
      description: '',
      totalPrice: 3500,
      provider: '',
      createdAt: '2026-03-05T08:00:00Z',
    },
  ],
  customParts: [{ id: 'custom-1', name: 'Geometrie', isCustom: true }],
  partIntervals: [{ vehicleId: 'v1', partId: 'engine-oil', intervalKm: 15000, intervalMonths: 12 }],
  expenseRecords: [
    {
      id: 'e1',
      vehicleId: 'v1',
      date: '2026-02-10',
      category: 'insurance',
      amount: 8000,
      note: '',
      createdAt: '2026-02-10T08:00:00Z',
    },
  ],
  deadlines: [
    {
      id: 'd1',
      vehicleId: 'v1',
      title: 'STK',
      kind: 'stk',
      dueDate: '2027-01-01',
      repeatMonths: 24,
      note: '',
      completed: false,
      completedDates: ['2025-01-01'],
      createdAt: '2026-01-01T00:00:00Z',
    },
  ],
}

const emptyData: BackupData = {
  vehicles: [],
  activeVehicleId: null,
  fuelRecords: [],
  maintenanceRecords: [],
  customParts: [],
  partIntervals: [],
  expenseRecords: [],
  deadlines: [],
}

describe('backup', () => {
  it('creates a file that can be read back unchanged', () => {
    const text = JSON.stringify(createBackup(sample, now))
    const result = parseBackup(text)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.data).toEqual(sample)
  })

  it('accepts a backup without any data', () => {
    const result = parseBackup(JSON.stringify(createBackup(emptyData, now)))
    expect(result.ok).toBe(true)
  })

  it('rejects text that is not JSON', () => {
    expect(parseBackup('hello').ok).toBe(false)
  })

  it('rejects a file from another app', () => {
    expect(parseBackup(JSON.stringify({ app: 'other', version: 1, data: {} })).ok).toBe(false)
  })

  it('rejects another version of the backup format', () => {
    const file = { ...createBackup(sample, now), version: 2 }
    expect(parseBackup(JSON.stringify(file)).ok).toBe(false)
  })

  it('rejects a backup with a broken record', () => {
    const file = JSON.parse(JSON.stringify(createBackup(sample, now)))
    file.data.fuelRecords[0].liters = 'forty'
    const result = parseBackup(JSON.stringify(file))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('tankování')
  })
})