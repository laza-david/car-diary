export type FuelRecord = {
  id: string
  vehicleId: string
  // Date in the format YYYY-MM-DD
  date: string
  odometerKm: number
  liters: number
  pricePerLiter: number
  totalPrice: number
  station: string
  isFullTank: boolean
  // True when the user skipped writing down the refuel before this one
  missedPreviousFill: boolean
  createdAt: string
}

export type NewFuelRecord = Omit<FuelRecord, 'id' | 'createdAt'>