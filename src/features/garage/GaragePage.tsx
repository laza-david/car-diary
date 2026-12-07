import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { parseOptionalNonNegativeNumber } from '../../lib/numbers'
import type { FuelType, NewVehicle, Transmission, Vehicle } from '../../types/vehicle'
import { useExpenses } from '../expenses/expenseContext'
import { useFuelRecords } from '../fuel/fuelContext'
import { useMaintenanceRecords } from '../maintenance/maintenanceContext'
import { usePartIntervals } from '../maintenance/partIntervalContext'
import { useDeadlines } from '../reminders/deadlineContext'
import { useVehicles } from './vehicleContext'
import BackupSection from '../backup/BackupSection'

const fuelTypeLabels: Record<FuelType, string> = {
  petrol: 'Benzín',
  diesel: 'Nafta',
  lpg: 'LPG',
  cng: 'CNG',
  hybrid: 'Hybrid',
  electric: 'Elektro',
}

const transmissionLabels: Record<Transmission, string> = {
  manual: 'Manuální',
  automatic: 'Automatická',
}

const emptyForm = {
  make: '',
  model: '',
  generation: '',
  year: '',
  engine: '',
  fuelType: 'petrol' as FuelType,
  transmission: 'manual' as Transmission,
  registrationNumber: '',
  vin: '',
  purchaseDate: '',
  purchasePrice: '',
  startOdometerKm: '',
}

type FormState = typeof emptyForm

// Fills the form with the data of an existing vehicle (numbers become text)
function formFromVehicle(vehicle: Vehicle): FormState {
  return {
    make: vehicle.make,
    model: vehicle.model,
    generation: vehicle.generation,
    year: vehicle.year === null ? '' : String(vehicle.year),
    engine: vehicle.engine,
    fuelType: vehicle.fuelType,
    transmission: vehicle.transmission,
    registrationNumber: vehicle.registrationNumber,
    vin: vehicle.vin,
    purchaseDate: vehicle.purchaseDate,
    purchasePrice: vehicle.purchasePrice === null ? '' : String(vehicle.purchasePrice),
    startOdometerKm: vehicle.startOdometerKm === null ? '' : String(vehicle.startOdometerKm),
  }
}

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

export default function GaragePage() {
  const { vehicles, activeVehicle, addVehicle, updateVehicle, selectVehicle, deleteVehicle } =
    useVehicles()
  const { deleteRecordsForVehicle } = useFuelRecords()
  const { deleteRecordsForVehicle: deleteMaintenanceForVehicle } = useMaintenanceRecords()
  const { deleteIntervalsForVehicle } = usePartIntervals()
  const { deleteRecordsForVehicle: deleteExpensesForVehicle } = useExpenses()
  const { deleteDeadlinesForVehicle } = useDeadlines()

  const [form, setForm] = useState<FormState>(emptyForm)
  // The id of the vehicle being edited, null when a new vehicle is being added
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLElement>(null)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEditing(vehicle: Vehicle) {
    setForm(formFromVehicle(vehicle))
    setEditingId(vehicle.id)
    setError('')
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function cancelEditing() {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (form.make.trim() === '' || form.model.trim() === '') {
      setError('Vyplňte alespoň značku a model.')
      return
    }

    const year = parseOptionalNonNegativeNumber(form.year)
    const purchasePrice = parseOptionalNonNegativeNumber(form.purchasePrice)
    const startOdometerKm = parseOptionalNonNegativeNumber(form.startOdometerKm)

    if (year === undefined || purchasePrice === undefined || startOdometerKm === undefined) {
      setError('Rok, cena a kilometry musí být čísla (nesmí být záporná).')
      return
    }
    if (year !== null && (year < 1900 || year > new Date().getFullYear() + 1)) {
      setError('Rok výroby vypadá neplatně.')
      return
    }

    const data: NewVehicle = {
      make: form.make.trim(),
      model: form.model.trim(),
      generation: form.generation.trim(),
      year,
      engine: form.engine.trim(),
      fuelType: form.fuelType,
      transmission: form.transmission,
      registrationNumber: form.registrationNumber.trim(),
      vin: form.vin.trim(),
      purchaseDate: form.purchaseDate,
      purchasePrice,
      startOdometerKm,
    }

    if (editingId !== null) {
      updateVehicle(editingId, data)
    } else {
      addVehicle(data)
    }
    setForm(emptyForm)
    setEditingId(null)
    setError('')
  }

  function handleDelete(id: string, name: string) {
    const confirmed = window.confirm(
      `Opravdu smazat vozidlo ${name} včetně všech jeho záznamů? Tuto akci nelze vrátit zpět.`,
    )
    if (confirmed) {
      deleteVehicle(id)
      deleteRecordsForVehicle(id)
      deleteMaintenanceForVehicle(id)
      deleteIntervalsForVehicle(id)
      deleteExpensesForVehicle(id)
      deleteDeadlinesForVehicle(id)
      if (editingId === id) cancelEditing()
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">Garáž</h1>

      <section className="mt-6 space-y-3">
        {vehicles.length === 0 && (
          <div className="rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
            <p className="text-neutral-500 dark:text-neutral-400">
              Garáž je zatím prázdná. Přidejte své první auto níže.
            </p>
          </div>
        )}

        {vehicles.map((vehicle) => {
          const isActive = activeVehicle?.id === vehicle.id
          const name = `${vehicle.make} ${vehicle.model}`
          return (
            <div
              key={vehicle.id}
              className={`rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900 ${
                isActive ? 'ring-2 ring-blue-600' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{name}</h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {[vehicle.generation, vehicle.year, vehicle.engine]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {fuelTypeLabels[vehicle.fuelType]} · {transmissionLabels[vehicle.transmission]}
                    {vehicle.registrationNumber && ` · ${vehicle.registrationNumber}`}
                  </p>
                </div>
                {isActive && (
                  <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
                    Aktivní
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {!isActive && (
                  <button
                    type="button"
                    onClick={() => selectVehicle(vehicle.id)}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    Použít toto auto
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startEditing(vehicle)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-blue-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Upravit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(vehicle.id, name)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-neutral-800"
                >
                  Smazat
                </button>
              </div>
            </div>
          )
        })}
      </section>

      <section
        ref={formRef}
        className="mt-10 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <h2 className="text-xl font-semibold">{editingId !== null ? 'Upravit auto' : 'Přidat auto'}</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Značka *">
              <input
                className={inputClass}
                value={form.make}
                onChange={(e) => updateField('make', e.target.value)}
              />
            </Field>
            <Field label="Model *">
              <input
                className={inputClass}
                value={form.model}
                onChange={(e) => updateField('model', e.target.value)}
              />
            </Field>
            <Field label="Generace">
              <input
                className={inputClass}
                value={form.generation}
                onChange={(e) => updateField('generation', e.target.value)}
              />
            </Field>
            <Field label="Rok výroby">
              <input
                className={inputClass}
                inputMode="numeric"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
              />
            </Field>
            <Field label="Motor">
              <input
                className={inputClass}
                value={form.engine}
                onChange={(e) => updateField('engine', e.target.value)}
              />
            </Field>
            <Field label="SPZ">
              <input
                className={inputClass}
                value={form.registrationNumber}
                onChange={(e) => updateField('registrationNumber', e.target.value)}
              />
            </Field>
            <Field label="Palivo">
              <select
                className={inputClass}
                value={form.fuelType}
                onChange={(e) => updateField('fuelType', e.target.value as FuelType)}
              >
                {Object.entries(fuelTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Převodovka">
              <select
                className={inputClass}
                value={form.transmission}
                onChange={(e) => updateField('transmission', e.target.value as Transmission)}
              >
                {Object.entries(transmissionLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="VIN">
              <input
                className={inputClass}
                value={form.vin}
                onChange={(e) => updateField('vin', e.target.value)}
              />
            </Field>
            <Field label="Datum koupě">
              <input
                type="date"
                className={inputClass}
                value={form.purchaseDate}
                onChange={(e) => updateField('purchaseDate', e.target.value)}
              />
            </Field>
            <Field label="Cena při koupi (Kč)">
              <input
                className={inputClass}
                inputMode="decimal"
                value={form.purchasePrice}
                onChange={(e) => updateField('purchasePrice', e.target.value)}
              />
            </Field>
            <Field label="Stav tachometru dnes (km)">
              <input
                className={inputClass}
                inputMode="numeric"
                value={form.startOdometerKm}
                onChange={(e) => updateField('startOdometerKm', e.target.value)}
              />
            </Field>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId !== null ? 'Uložit změny' : 'Přidat do garáže'}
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

      <BackupSection />
    </div>
  )
}