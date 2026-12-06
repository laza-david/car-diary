import { buildTimeline, type TimelineEntry } from '../../lib/timeline'
import { useExpenses } from '../expenses/expenseContext'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from '../maintenance/maintenanceContext'
import { useDeadlines } from '../reminders/deadlineContext'

type TimelineResult = {
  entries: TimelineEntry[]
  // Names of service parts by id, needed to show what was done at a service visit
  partNames: Map<string, string>
}

// The history of the active vehicle (empty when there is no vehicle yet)
export function useVehicleTimeline(): TimelineResult {
  const { activeVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords, parts } = useMaintenanceRecords()
  const { records: expenseRecords } = useExpenses()
  const { deadlines } = useDeadlines()

  const partNames = new Map(parts.map((part) => [part.id, part.name]))
  const entries = activeVehicle
    ? buildTimeline({
        vehicleId: activeVehicle.id,
        fuelRecords,
        maintenanceRecords,
        expenseRecords,
        deadlines,
      })
    : []

  return { entries, partNames }
}