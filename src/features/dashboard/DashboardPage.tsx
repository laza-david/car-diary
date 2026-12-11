import { Link } from 'react-router-dom'
import {
  buildCostItems,
  calculateCostPerKm,
  calculateFuelCosts,
  calculateYearStats,
} from '../../lib/expenseStats'
import { formatNumber } from '../../lib/format'
import { calculateAverageConsumption, calculateFuelStats } from '../../lib/fuelConsumption'
import { calculateTrackedDistanceKm } from '../../lib/trackedDistance'
import { useExpenses } from '../expenses/expenseContext'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import TimelineEntryRow from '../history/TimelineEntryRow'
import { useVehicleTimeline } from '../history/useVehicleTimeline'
import { useMaintenanceRecords } from '../maintenance/maintenanceContext'
import { usePartStatuses } from '../maintenance/usePartStatuses'

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>}
    </div>
  )
}

function formatMoney(value: number): string {
  return `${formatNumber(value, 0)} Kč`
}

export default function DashboardPage() {
  const { vehicles, activeVehicle, selectVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords } = useMaintenanceRecords()
  const { records: expenseRecords } = useExpenses()
  const { currentOdometerKm, today } = usePartStatuses()
  const { entries, partNames } = useVehicleTimeline()

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Car Diary</h1>
        <div className="mt-6 rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
          <p className="text-neutral-500 dark:text-neutral-400">
            Vítejte. Začněte přidáním prvního auta v{' '}
            <Link to="/garage" className="text-blue-600 underline">
              Garáži
            </Link>
            .
          </p>
        </div>
      </div>
    )
  }

  const vehicleId = activeVehicle.id
  const vehicleFuelRecords = fuelRecords.filter((record) => record.vehicleId === vehicleId)

  const averageConsumption = calculateAverageConsumption(calculateFuelStats(vehicleFuelRecords))

  const costItems = buildCostItems({ vehicleId, fuelRecords, maintenanceRecords, expenseRecords })
  const yearStats = calculateYearStats(costItems, today.getFullYear(), today)
  // Spending in the current month: fuel + service + manual expenses
  const thisMonth = yearStats.monthly[today.getMonth()]
  const monthTotal = thisMonth ? thisMonth.fuel + thisMonth.maintenance + thisMonth.other : 0

  const trackedDistanceKm = calculateTrackedDistanceKm([
    activeVehicle.startOdometerKm,
    ...vehicleFuelRecords.map((record) => record.odometerKm),
    ...maintenanceRecords.filter((r) => r.vehicleId === vehicleId).map((r) => r.odometerKm),
  ])
  const costPerKm = calculateCostPerKm(calculateFuelCosts(costItems), trackedDistanceKm)

  const recentEntries = entries.slice(0, 6)

  const vehicleDetails = [activeVehicle.generation, activeVehicle.year, activeVehicle.engine]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Přehled</h1>
        {vehicles.length > 1 && (
          <select
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            value={activeVehicle.id}
            onChange={(e) => selectVehicle(e.target.value)}
          >
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.make} {vehicle.model}
              </option>
            ))}
          </select>
        )}
      </div>

      <section className="mt-6 rounded-3xl bg-blue-600 p-8 text-white shadow-sm">
        {vehicleDetails && <p className="text-sm text-blue-100">{vehicleDetails}</p>}
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          {activeVehicle.make} {activeVehicle.model}
        </h2>
        {activeVehicle.registrationNumber && (
          <p className="mt-1 text-sm text-blue-100">{activeVehicle.registrationNumber}</p>
        )}
        <p className="mt-8 text-xs text-blue-100">Aktuální stav tachometru</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight">
          {currentOdometerKm !== null ? `${formatNumber(currentOdometerKm, 0)} km` : '—'}
        </p>
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Průměrná spotřeba"
          value={averageConsumption !== null ? `${formatNumber(averageConsumption, 2)} l/100 km` : '—'}
          hint={averageConsumption === null ? 'Po dvou tankováních do plna.' : undefined}
        />
        <StatCard
          label="Cena za kilometr"
          value={costPerKm !== null ? `${formatNumber(costPerKm, 2)} Kč/km` : '—'}
          hint={costPerKm === null ? 'Po dvou různých stavech tachometru.' : 'Jen z tankování.'}
        />
        <StatCard label="Výdaje tento měsíc" value={formatMoney(monthTotal)} />
        <StatCard label={`Výdaje v roce ${today.getFullYear()}`} value={formatMoney(yearStats.total)} />
      </section>

      <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Poslední aktivita</h2>
          <Link to="/history" className="text-sm font-medium text-blue-600 hover:underline">
            Celá historie
          </Link>
        </div>
        {recentEntries.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            Zatím tu nic není. Začněte zápisem tankování nebo servisu.
          </p>
        ) : (
          <div className="mt-2 divide-y divide-neutral-100 dark:divide-neutral-800">
            {recentEntries.map((entry) => (
              <TimelineEntryRow key={entry.id} entry={entry} partNames={partNames} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}