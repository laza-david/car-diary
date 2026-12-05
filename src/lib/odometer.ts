// The current odometer is the highest reading we know about.
// Pass in every reading from the vehicle (start value, refuels, service visits); nulls are ignored.
export function getCurrentOdometerKm(readings: Array<number | null>): number | null {
  let highest: number | null = null
  for (const reading of readings) {
    if (reading !== null && (highest === null || reading > highest)) {
      highest = reading
    }
  }
  return highest
}