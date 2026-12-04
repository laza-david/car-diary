import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { calculateAverageConsumption, calculateFuelStats } from '../../lib/fuelConsumption'
import { parsePositiveNumber } from '../../lib/numbers'
import { useVehicles } from '../garage/vehicleContext'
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

function formatNumber(value: number, digits: number): string {
  return value.toLocaleString('cs-CZ', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

// Today's date in the local time zone, in the format used by <input type="date">
function todayAsInputValue(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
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

export default function FuelPage() {
  const { activeVehicle } = useVehicles()
  const { records, addRecord, deleteRecord } = useFuelRecords()
  const [form, setForm] = useState<FormState>(createEmptyForm)
  const [error, setError] = useState('')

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

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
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

    addRecord({
      vehicleId: activeVehicle.id,
      date: form.date,
      odometerKm,
      liters,
      pricePerLiter,
      totalPrice,
      station: form.station.trim(),
      isFullTank: form.isFullTank,
      missedPreviousFill: form.missedPreviousFill,
    })
    setForm(createEmptyForm())
    setError('')
  }

  function handleDelete(id: string) {
    if (window.confirm('Opravdu smazat toto tankování?')) deleteRecord(id)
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

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
        <h2 className="text-xl font-semibold">Přidat tankování</h2>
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

          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Přidat tankování
          </button>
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
                    <td className="py-2.5 text-right">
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