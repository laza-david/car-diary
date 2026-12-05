// How often a part should be changed, set separately for each vehicle
export type PartInterval = {
  vehicleId: string
  partId: string
  // Either value can be null when the user only cares about the other one
  intervalKm: number | null
  intervalMonths: number | null
}