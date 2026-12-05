export type ServicePart = {
  id: string
  name: string
  isCustom: boolean
}

export type MaintenanceCategory = 'maintenance' | 'repair' | 'other'

export type MaintenanceRecord = {
  id: string
  vehicleId: string
  // Date in the format YYYY-MM-DD
  date: string
  odometerKm: number
  category: MaintenanceCategory
  // Ids of the parts or tasks done during this visit (can be empty for a general repair)
  partIds: string[]
  description: string
  // Total price of the whole visit; null when the user did not enter it
  totalPrice: number | null
  provider: string
  createdAt: string
}

export type NewMaintenanceRecord = Omit<MaintenanceRecord, 'id' | 'createdAt'>