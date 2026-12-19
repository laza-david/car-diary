import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatDateString, formatNumber, todayAsInputValue } from '../../lib/format'
import { calculateAverageConsumption, calculateFuelStats } from '../../lib/fuelConsumption'
import { calculateDrivingAverages, calculateFuelDistanceStats } from '../../lib/fuelDistance'
import { parsePositiveNumber } from '../../lib/numbers'
import type { FuelRecord } from '../../types/fuel'
import { useVehicles } from '../garage/vehicleContext'
import FuelCharts from './FuelCharts'
import { useFuelRecords } from './fuelContext'

const inputClass =
  'w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 dark:border-neutral-700 dark:bg-neutral-950'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      {children}
    </label>
  )
}
function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>
    </div>
  )
}
function createEmptyForm() {
  return {
    date: todayAsInputValue(),
    odometerKm: '',
    liters: '',
    pricePerLiter: '',
    totalPrice: '',
    station: '',
    isFullTank: true,
    missedPreviousFill: false,
  }
}

type FormState = ReturnType<typeof createEmptyForm>

// Fills the form with the data of an existing record (numbers become text)
function formFromRecord(record: FuelRecord): FormState {
  return {
    date: record.date,
    odometerKm: String(record.odometerKm),
    liters: String(record.liters),
    pricePerLiter: String(record.pricePerLiter),
    totalPrice: String(record.totalPrice),
    station: record.station,
    isFullTank: record.isFullTank,
    missedPreviousFill: record.missedPreviousFill,
  }
}

export default function FuelPage() {
  const { activeVehicle } = useVehicles()
  const { records, addRecord, updateRecord, deleteRecord } = useFuelRecords()
  const [form, setForm] = useState<FormState>(createEmptyForm)
  // The id of the record being edited, null when a new record is being added
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLElement>(null)

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Tankování</h1>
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

  const vehicleRecords = records.filter((record) => record.vehicleId === activeVehicle.id)
  const stats = calculateFuelStats(vehicleRecords)
  const averageConsumption = calculateAverageConsumption(stats)
  // Newest first for display
  const rows = [...stats].reverse()
    const distanceStats = calculateFuelDistanceStats(vehicleRecords)
  const averages = calculateDrivingAverages(vehicleRecords)

  function describeDistance(recordId: string): string {
    const km = distanceStats.kmSincePrevious.get(recordId)
    return km !== undefined ? `${formatNumber(km, 0)} km` : '—'
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEditing(record: FuelRecord) {
    setForm(formFromRecord(record))
    setEditingId(record.id)
    setError('')
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function cancelEditing() {
    setForm(createEmptyForm())
    setEditingId(null)
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeVehicle) return

    const odometerKm = parsePositiveNumber(form.odometerKm)
    const liters = parsePositiveNumber(form.liters)
    const pricePerLiter = parsePositiveNumber(form.pricePerLiter)
    const totalPrice = parsePositiveNumber(form.totalPrice)

    if (form.date === '') {
      setError('Vyplňte datum.')
      return
    }
    if (
      odometerKm === null ||
      liters === null ||
      pricePerLiter === null ||
      totalPrice === null
    ) {
      setError('Tachometr, litry a obě ceny musí být kladná čísla.')
      return
    }

    // Small differences are normal (rounding), a big one most likely means a typo
    const expectedTotal = liters * pricePerLiter
    if (Math.abs(expectedTotal - totalPrice) / totalPrice > 0.03) {
      setError(
        `Čísla si neodpovídají: ${formatNumber(liters, 2)} l × ${formatNumber(pricePerLiter, 2)} Kč/l = ${formatNumber(expectedTotal, 2)} Kč, ale celková cena je ${formatNumber(totalPrice, 2)} Kč. Zkontrolujte překlep.`,
      )
      return
    }

    const data = {
      vehicleId: activeVehicle.id,
      date: form.date,
      odometerKm,
      liters,
      pricePerLiter,
      totalPrice,
      station: form.station.trim(),
      isFullTank: form.isFullTank,
      missedPreviousFill: form.missedPreviousFill,
    }

    if (editingId !== null) {
      updateRecord(editingId, data)
    } else {
      addRecord(data)
    }
    setForm(createEmptyForm())
    setEditingId(null)
    setError('')
  }

  function handleDelete(id: string) {
    if (window.confirm('Opravdu smazat toto tankování?')) {
      deleteRecord(id)
      if (editingId === id) cancelEditing()
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight">Tankování</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {activeVehicle.make} {activeVehicle.model}
      </p>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Průměrná spotřeba
          </p>
          <p className="mt-2 text-3xl font-semibold">
            {averageConsumption !== null ? `${formatNumber(averageConsumption, 2)} l/100 km` : '—'}
          </p>
          {averageConsumption === null && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Zobrazí se po dvou tankováních do plna.
            </p>
          )}
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Počet tankování
          </p>
          <p className="mt-2 text-3xl font-semibold">{vehicleRecords.length}</p>
        </div>
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Nejvíc km na jednu nádrž"
          value={
            distanceStats.longestTank !== null
              ? `${formatNumber(distanceStats.longestTank.distanceKm, 0)} km`
              : '—'
          }
          hint={
            distanceStats.longestTank !== null
              ? `Tankování ${formatDateString(distanceStats.longestTank.date)}`
              : 'Zobrazí se po dvou tankováních.'
          }
        />
        <StatCard
          label="Průměrný nájezd za den"
          value={averages !== null ? `${formatNumber(averages.perDay, 1)} km` : '—'}
          hint={
            averages !== null
              ? `Z období ${averages.daysCovered} dnů.`
              : 'Zobrazí se po dvou tankováních v různých dnech.'
          }
        />
        <StatCard
          label="Průměrný nájezd za měsíc"
          value={averages !== null ? `${formatNumber(averages.perMonth, 0)} km` : '—'}
          hint="Odhad podle denního průměru."
        />
        <StatCard
          label="Průměrný nájezd za rok"
          value={averages !== null ? `${formatNumber(averages.perYear, 0)} km` : '—'}
          hint="Odhad podle denního průměru."
        />
      </section>
      <FuelCharts stats={stats} />

      <section
        ref={formRef}
        className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <h2 className="text-xl font-semibold">
          {editingId !== null ? 'Upravit tankování' : 'Přidat tankování'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Datum">
              <input
                type="date"
                className={inputClass}
                value={form.date}
                onChange={(e) => updateField('date', e.target.value)}
              />
            </Field>
            <Field label="Stav tachometru (km)">
              <input
                className={inputClass}
                inputMode="numeric"
                value={form.odometerKm}
                onChange={(e) => updateField('odometerKm', e.target.value)}
              />
            </Field>
            <Field label="Natankováno (litry)">
              <input
                className={inputClass}
                inputMode="decimal"
                value={form.liters}
                onChange={(e) => updateField('liters', e.target.value)}
              />
            </Field>
            <Field label="Cena za litr (Kč)">
              <input
                className={inputClass}
                inputMode="decimal"
                value={form.pricePerLiter}
                onChange={(e) => updateField('pricePerLiter', e.target.value)}
              />
            </Field>
            <Field label="Celková cena (Kč)">
              <input
                className={inputClass}
                inputMode="decimal"
                value={form.totalPrice}
                onChange={(e) => updateField('totalPrice', e.target.value)}
              />
            </Field>
            <Field label="Čerpací stanice">
              <input
                className={inputClass}
                value={form.station}
                onChange={(e) => updateField('station', e.target.value)}
              />
            </Field>
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              checked={form.isFullTank}
              onChange={(e) => updateField('isFullTank', e.target.checked)}
            />
            Natankováno do plna
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              checked={form.missedPreviousFill}
              onChange={(e) => updateField('missedPreviousFill', e.target.checked)}
            />
            Předchozí tankování jsem nezapsal
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId !== null ? 'Uložit změny' : 'Přidat tankování'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-xl px-5 py-2.5 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Zrušit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
        <h2 className="text-xl font-semibold">Historie tankování</h2>
        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            Zatím tu nic není.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-neutral-500 dark:text-neutral-400">
                <tr>
                  <th className="py-2 pr-4 font-medium">Datum</th>
                  <th className="py-2 pr-4 font-medium">Tachometr</th>
                  <th className="py-2 pr-4 font-medium">Ujeto</th>
                  <th className="py-2 pr-4 font-medium">Litry</th>
                  <th className="py-2 pr-4 font-medium">Kč/l</th>
                  <th className="py-2 pr-4 font-medium">Celkem</th>
                  <th className="py-2 pr-4 font-medium">Spotřeba</th>
                  <th className="py-2 pr-4 font-medium">Stanice</th>
                  <th className="py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ record, consumptionPer100Km }) => (
                  <tr
                    key={record.id}
                    className="border-t border-neutral-100 dark:border-neutral-800"
                  >
                    <td className="whitespace-nowrap py-2.5 pr-4">{record.date}</td>
                    <td className="whitespace-nowrap py-2.5 pr-4">
                      {formatNumber(record.odometerKm, 0)} km
                    </td>
                      <td className="whitespace-nowrap py-2.5 pr-4 font-medium">
                      {describeDistance(record.id)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4">
                      {formatNumber(record.liters, 2)}
                      {!record.isFullTank && (
                        <span className="ml-1 text-xs text-neutral-500">(částečné)</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4">
                      {formatNumber(record.pricePerLiter, 2)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4">
                      {formatNumber(record.totalPrice, 2)} Kč
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4 font-medium">
                      {consumptionPer100Km !== null
                        ? `${formatNumber(consumptionPer100Km, 2)} l/100 km`
                        : '—'}
                    </td>
                    <td className="py-2.5 pr-4">{record.station || '—'}</td>
                    <td className="whitespace-nowrap py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => startEditing(record)}
                        className="mr-3 text-xs font-medium text-blue-600 hover:underline"
                      >
                        Upravit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(record.id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Smazat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}