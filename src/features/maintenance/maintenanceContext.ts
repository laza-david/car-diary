import { createContext, useContext } from 'react'
import type { MaintenanceRecord, NewMaintenanceRecord, ServicePart } from '../../types/maintenance'

export type MaintenanceContextValue = {
  records: MaintenanceRecord[]
  // Ready-made parts followed by the user's own parts
  parts: ServicePart[]
  addRecord: (data: NewMaintenanceRecord) => void
  updateRecord: (id: string, data: NewMaintenanceRecord) => void
  deleteRecord: (id: string) => void
  deleteRecordsForVehicle: (vehicleId: string) => void
  // Returns the new part (or the existing one with the same name), null for an empty name
  addCustomPart: (name: string) => ServicePart | null
    // Deletes a custom part and removes it from every service record that uses it
  deleteCustomPart: (id: string) => void
}

export const MaintenanceContext = createContext<MaintenanceContextValue | null>(null)

export function useMaintenanceRecords(): MaintenanceContextValue {
  const value = useContext(MaintenanceContext)
  if (!value) {
    throw new Error('useMaintenanceRecords must be used inside MaintenanceProvider')
  }
  return value
}