import type { FuelRecord } from '../types/fuel'
import { sortFuelRecords } from './fuelConsumption'

export type LongestTank = {
  distanceKm: number
  // Date of the refuel that ended this longest distance
  date: string
}

export type FuelDistanceStats = {
  // Kilometres driven since the previous refuel, by record id
  kmSincePrevious: Map<string, number>
  longestTank: LongestTank | null
}

// A forgotten refuel means the distance would cover more than one tank, so it is left out
export function calculateFuelDistanceStats(records: FuelRecord[]): FuelDistanceStats {
  const kmSincePrevious = new Map<string, number>()
  let longestTank: LongestTank | null = null
  let previous: FuelRecord | null = null

  for (const record of sortFuelRecords(records)) {
    if (previous !== null && !record.missedPreviousFill) {
      const distanceKm = record.odometerKm - previous.odometerKm
      if (distanceKm > 0) {
        kmSincePrevious.set(record.id, distanceKm)
        if (longestTank === null || distanceKm > longestTank.distanceKm) {
          longestTank = { distanceKm, date: record.date }
        }
      }
    }
    previous = record
  }

  return { kmSincePrevious, longestTank }
}

export type DrivingAverages = {
  // Number of days between the first and the last refuel
  daysCovered: number
  perDay: number
  perMonth: number
  perYear: number
}

const DAY_MS = 24 * 60 * 60 * 1000

// Average distance driven, counted from the first to the last refuel.
// Month and year are estimates based on the daily average.
export function calculateDrivingAverages(records: FuelRecord[]): DrivingAverages | null {
  const sorted = sortFuelRecords(records)
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  if (!first || !last) return null

  const distanceKm = last.odometerKm - first.odometerKm
  const daysCovered = Math.round((Date.parse(last.date) - Date.parse(first.date)) / DAY_MS)
  if (distanceKm <= 0 || daysCovered <= 0) return null

  const perDay = distanceKm / daysCovered
  return { daysCovered, perDay, perMonth: perDay * (365 / 12), perYear: perDay * 365 }
}