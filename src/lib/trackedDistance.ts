// Distance covered during the period we have data for:
// the highest known odometer reading minus the lowest one.
// Returns null when there are fewer than two different readings.
export function calculateTrackedDistanceKm(readings: Array<number | null>): number | null {
  let lowest: number | null = null
  let highest: number | null = null
  for (const reading of readings) {
    if (reading === null) continue
    if (lowest === null || reading < lowest) lowest = reading
    if (highest === null || reading > highest) highest = reading
  }
  if (lowest === null || highest === null || highest <= lowest) return null
  return highest - lowest
}