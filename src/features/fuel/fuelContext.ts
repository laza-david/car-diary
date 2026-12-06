import { createContext, useContext } from 'react'
import type { FuelRecord, NewFuelRecord } from '../../types/fuel'

export type FuelContextValue = {
  records: FuelRecord[]
  addRecord: (data: NewFuelRecord) => void
  updateRecord: (id: string, data: NewFuelRecord) => void
  deleteRecord: (id: string) => void
  deleteRecordsForVehicle: (vehicleId: string) => void
}

export const FuelContext = createContext<FuelContextValue | null>(null)

export function useFuelRecords(): FuelContextValue {
  const value = useContext(FuelContext)
  if (!value) {
    throw new Error('useFuelRecords must be used inside FuelProvider')
  }
  return value
}