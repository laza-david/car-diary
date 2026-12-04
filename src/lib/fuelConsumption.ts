import type { FuelRecord } from '../types/fuel'

export type FuelRecordWithStats = {
  record: FuelRecord
  // The three values below are set only for a full-tank record that closes a valid interval
  distanceKm: number | null
  litersUsed: number | null
  consumptionPer100Km: number | null
}

export function sortFuelRecords(records: FuelRecord[]): FuelRecord[] {
  return [...records].sort(
    (a, b) => a.odometerKm - b.odometerKm || a.date.localeCompare(b.date),
  )
}

// Consumption can only be measured between two full-tank refuels.
// Litres from partial refuels in between are added to the interval.
export function calculateFuelStats(records: FuelRecord[]): FuelRecordWithStats[] {
  // Odometer of the last full tank that starts a measured interval
  let baselineOdometerKm: number | null = null
  // Litres added since that full tank (the baseline refuel itself is not counted)
  let litersSinceBaseline = 0

  return sortFuelRecords(records).map((record): FuelRecordWithStats => {
    const noStats: FuelRecordWithStats = {
      record,
      distanceKm: null,
      litersUsed: null,
      consumptionPer100Km: null,
    }

    // A forgotten refuel makes the fuel amount unknown, so the interval is broken
    if (record.missedPreviousFill) {
      baselineOdometerKm = null
      litersSinceBaseline = 0
    }

    if (baselineOdometerKm === null) {
      if (record.isFullTank) {
        baselineOdometerKm = record.odometerKm
        litersSinceBaseline = 0
      }
      return noStats
    }

    litersSinceBaseline += record.liters
    if (!record.isFullTank) return noStats

    const distanceKm = record.odometerKm - baselineOdometerKm
    const litersUsed = litersSinceBaseline
    baselineOdometerKm = record.odometerKm
    litersSinceBaseline = 0

    // Same or lower odometer than before: the data cannot be trusted for this interval
    if (distanceKm <= 0) return noStats

    return {
      record,
      distanceKm,
      litersUsed,
      consumptionPer100Km: (litersUsed / distanceKm) * 100,
    }
  })
}

// Average weighted by distance: all litres divided by all kilometres
export function calculateAverageConsumption(stats: FuelRecordWithStats[]): number | null {
  let totalLiters = 0
  let totalDistanceKm = 0
  for (const item of stats) {
    if (item.litersUsed !== null && item.distanceKm !== null) {
      totalLiters += item.litersUsed
      totalDistanceKm += item.distanceKm
    }
  }
  return totalDistanceKm > 0 ? (totalLiters / totalDistanceKm) * 100 : null
}