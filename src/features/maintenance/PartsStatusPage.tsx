import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { formatDateString, formatNumber } from '../../lib/format'
import { parseOptionalNonNegativeNumber } from '../../lib/numbers'
import { getCurrentOdometerKm } from '../../lib/odometer'
import { calculatePartStatuses, type PartStatus, type PartStatusLevel } from '../../lib/partStatus'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from './maintenanceContext'
import MaintenanceTabs from './MaintenanceTabs'
import { usePartIntervals } from './partIntervalContext'

const levelLabels: Record<PartStatusLevel, string> = {
  overdue: 'Po termínu',
  soon: 'Brzy',
  ok: 'V pořádku',
  'no-interval': 'Bez intervalu',
  never: 'Zatím nezapsáno',
}

const levelClasses: Record<PartStatusLevel, string> = {
  overdue: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  soon: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  ok: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  'no-interval': 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  never: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
}

const inputClass =
  'w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 dark:border-neutral-700 dark:bg-neutral-950'

function describeRemaining(status: PartStatus): string {
  const texts: string[] = []
  if (status.kmRemaining !== null) {
    texts.push(
      status.kmRemaining >= 0
        ? `Zbývá ${formatNumber(status.kmRemaining, 0)} km`
        : `Po termínu o ${formatNumber(-status.kmRemaining, 0)} km`,
    )
  }
  if (status.monthsRemaining !== null) {
    texts.push(
      status.monthsRemaining >= 0
        ? `Zbývá ${status.monthsRemaining} měs.`
        : `Po termínu o ${-status.monthsRemaining} měs.`,
    )
  }
  return texts.join(' · ')
}

function describeInterval(status: PartStatus): string {
  const texts: string[] = []
  if (status.intervalKm !== null) texts.push(`${formatNumber(status.intervalKm, 0)} km`)
  if (status.intervalMonths !== null) texts.push(`${status.intervalMonths} měs.`)
  return texts.join(' / ')
}

export default function PartsStatusPage() {
  const { activeVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords, parts } = useMaintenanceRecords()
  const { intervals, setPartInterval } = usePartIntervals()
  const [today] = useState(() => new Date())
  const [editingPartId, setEditingPartId] = useState<string | null>(null)
  const [kmText, setKmText] = useState('')
  const [monthsText, setMonthsText] = useState('')
  const [error, setError] = useState('')

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Servis</h1>
        <div className="mt-6 rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
          <p className="text-neutral-500 dark:text-neutral-400">
            Nejdřív přidejte auto v{' '}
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
  const overdueCount = statuses.filter((s) => s.level === 'overdue').length
  const soonCount = statuses.filter((s) => s.level === 'soon').length

  function startEditing(status: PartStatus) {
    setEditingPartId(status.part.id)
    setKmText(status.intervalKm !== null ? String(status.intervalKm) : '')
    setMonthsText(status.intervalMonths !== null ? String(status.intervalMonths) : '')
    setError('')
  }

  function handleSave(event: FormEvent<HTMLFormElement>, partId: string) {
    event.preventDefault()
    const intervalKm = parseOptionalNonNegativeNumber(kmText)
    const intervalMonths = parseOptionalNonNegativeNumber(monthsText)

    if (intervalKm === undefined || intervalMonths === undefined) {
      setError('Interval musí být číslo (nebo pole nechte prázdné).')
      return
    }
    if (
      (intervalKm !== null && intervalKm <= 0) ||
      (intervalMonths !== null && (intervalMonths <= 0 || !Number.isInteger(intervalMonths)))
    ) {
      setError('Interval musí být větší než nula a měsíce celé číslo.')
      return
    }

    setPartInterval(vehicleId, partId, intervalKm, intervalMonths)
    setEditingPartId(null)
    setError('')
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight">Servis</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {activeVehicle.make} {activeVehicle.model}
      </p>
      <MaintenanceTabs />

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Aktuální stav tachometru
          </p>
          <p className="mt-2 text-3xl font-semibold">
            {currentOdometerKm !== null ? `${formatNumber(currentOdometerKm, 0)} km` : '—'}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Po termínu</p>
          <p className="mt-2 text-3xl font-semibold">{overdueCount}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Brzy</p>
          <p className="mt-2 text-3xl font-semibold">{soonCount}</p>
        </div>
      </section>
      <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
        Stav tachometru se bere z nejnovějšího zápisu (počáteční stav auta, tankování, servis).
        Čím častěji zapisujete, tím přesnější je počítadlo kilometrů od výměny.
      </p>

      <section className="mt-6 space-y-3">
        {statuses.map((status) => {
          const isEditing = editingPartId === status.part.id
          return (
            <div
              key={status.part.id}
              className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-base font-semibold">{status.part.name}</h2>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${levelClasses[status.level]}`}
                >
                  {levelLabels[status.level]}
                </span>
              </div>

              {status.lastDate !== null && status.lastOdometerKm !== null && (
                <div className="mt-3 space-y-1 text-sm">
                  <p className="text-neutral-500 dark:text-neutral-400">
                    Naposledy: {formatDateString(status.lastDate)} při{' '}
                    {formatNumber(status.lastOdometerKm, 0)} km
                  </p>
                  <p>
                    Od výměny:{' '}
                    <span className="font-medium">
                      {status.kmSinceLast !== null
                        ? `${formatNumber(status.kmSinceLast, 0)} km`
                        : '—'}
                    </span>
                    {status.monthsSinceLast !== null && ` · ${status.monthsSinceLast} měs.`}
                  </p>
                </div>
              )}

              {(status.intervalKm !== null || status.intervalMonths !== null) && (
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  Interval: {describeInterval(status)}
                  {describeRemaining(status) && ` · ${describeRemaining(status)}`}
                </p>
              )}

              {isEditing ? (
                <form onSubmit={(e) => handleSave(e, status.part.id)} className="mt-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Interval (km)
                      </span>
                      <input
                        className={inputClass}
                        inputMode="numeric"
                        value={kmText}
                        onChange={(e) => setKmText(e.target.value)}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Interval (měsíce)
                      </span>
                      <input
                        className={inputClass}
                        inputMode="numeric"
                        value={monthsText}
                        onChange={(e) => setMonthsText(e.target.value)}
                      />
                    </label>
                  </div>
                  {error && <p className="text-sm text-red-600">{error}</p>}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Uložit
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPartId(null)}
                      className="rounded-xl px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Zrušit
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => startEditing(status)}
                  className="mt-4 text-sm font-medium text-blue-600 hover:underline"
                >
                  {status.intervalKm !== null || status.intervalMonths !== null
                    ? 'Upravit interval'
                    : 'Nastavit interval'}
                </button>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}