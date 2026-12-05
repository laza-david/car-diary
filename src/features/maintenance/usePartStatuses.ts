import { useState } from 'react'
import { getCurrentOdometerKm } from '../../lib/odometer'
import { calculatePartStatuses, type PartStatus } from '../../lib/partStatus'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from './maintenanceContext'
import { usePartIntervals } from './partIntervalContext'

type PartStatusesResult = {
  statuses: PartStatus[]
  currentOdometerKm: number | null
  today: Date
}

// Part statuses of the active vehicle (empty when there is no vehicle yet)
export function usePartStatuses(): PartStatusesResult {
  const { activeVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords, parts } = useMaintenanceRecords()
  const { intervals } = usePartIntervals()
  const [today] = useState(() => new Date())

  if (!activeVehicle) {
    return { statuses: [], currentOdometerKm: null, today }
  }

  const vehicleId = activeVehicle.id
  const currentOdometerKm = getCurrentOdometerKm([
    activeVehicle.startOdometerKm,
    ...fuelRecords.filter((r) => r.vehicleId === vehicleId).map((r) => r.odometerKm),
    ...maintenanceRecords.filter((r) => r.vehicleId === vehicleId).map((r) => r.odometerKm),
  ])

  const statuses = calculatePartStatuses({
    parts,
    records: maintenanceRecords,
    intervals,
    vehicleId,
    currentOdometerKm,
    today,
  })

  return { statuses, currentOdometerKm, today }
}