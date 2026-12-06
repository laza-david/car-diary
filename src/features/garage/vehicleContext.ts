import { createContext, useContext } from 'react'
import type { NewVehicle, Vehicle } from '../../types/vehicle'

export type VehicleContextValue = {
  vehicles: Vehicle[]
  activeVehicle: Vehicle | null
  addVehicle: (data: NewVehicle) => void
  updateVehicle: (id: string, data: NewVehicle) => void
  selectVehicle: (id: string) => void
  deleteVehicle: (id: string) => void
}

export const VehicleContext = createContext<VehicleContextValue | null>(null)

export function useVehicles(): VehicleContextValue {
  const value = useContext(VehicleContext)
  if (!value) {
    throw new Error('useVehicles must be used inside VehicleProvider')
  }
  return value
}