import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatDateString, formatNumber, todayAsInputValue } from '../../lib/format'
import { parseOptionalNonNegativeNumber, parsePositiveNumber } from '../../lib/numbers'
import type { MaintenanceCategory, MaintenanceRecord, ServicePart } from '../../types/maintenance'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from './maintenanceContext'
import { maintenanceCategoryLabels } from './maintenanceLabels'
import MaintenanceTabs from './MaintenanceTabs'
import { usePartIntervals } from './partIntervalContext'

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

function createEmptyForm() {
  return {
    date: todayAsInputValue(),
    odometerKm: '',
    category: 'maintenance' as MaintenanceCategory,
    partIds: [] as string[],
    description: '',
    totalPrice: '',
    provider: '',
  }
}

type FormState = ReturnType<typeof createEmptyForm>

// Fills the form with the data of an existing record (numbers become text)
function formFromRecord(record: MaintenanceRecord): FormState {
  return {
    date: record.date,
    odometerKm: String(record.odometerKm),
    category: record.category,
    partIds: [...record.partIds],
    description: record.description,
    totalPrice: record.totalPrice === null ? '' : String(record.totalPrice),
    provider: record.provider,
  }
}

export default function MaintenancePage() {
  const { activeVehicle } = useVehicles()
    const {
    records,
    parts,
    addRecord,
    updateRecord,
    deleteRecord,
    addCustomPart,
    deleteCustomPart,
  } = useMaintenanceRecords()
  const { deleteIntervalsForPart } = usePartIntervals()
  const [form, setForm] = useState<FormState>(createEmptyForm)
  // The id of the record being edited, null when a new record is being added
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newPartName, setNewPartName] = useState('')
  const [error, setError] = useState('')
  const formRef = useRef<HTMLElement>(null)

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

  const vehicleRecords = records
    .filter((record) => record.vehicleId === activeVehicle.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.odometerKm - a.odometerKm)
  const totalSpent = vehicleRecords.reduce((sum, record) => sum + (record.totalPrice ?? 0), 0)
  const partNames = new Map(parts.map((part) => [part.id, part.name]))

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function togglePart(id: string) {
    setForm((current) => ({
      ...current,
      partIds: current.partIds.includes(id)
        ? current.partIds.filter((partId) => partId !== id)
        : [...current.partIds, id],
    }))
  }

  function handleAddCustomPart() {
    const part = addCustomPart(newPartName)
    if (!part) return
    setForm((current) =>
      current.partIds.includes(part.id)
        ? current
        : { ...current, partIds: [...current.partIds, part.id] },
    )
    setNewPartName('')
  }

  function handleCustomPartKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter in this field adds the part instead of submitting the whole form
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAddCustomPart()
    }
  }

    function handleDeleteCustomPart(part: ServicePart) {
    const message = `Opravdu smazat díl „${part.name}“? Odebere se i ze všech servisních záznamů, kde je použitý.`
    if (!window.confirm(message)) return
    deleteCustomPart(part.id)
    deleteIntervalsForPart(part.id)
    // The part may also be ticked in the form that is open right now
    setForm((current) => ({
      ...current,
      partIds: current.partIds.filter((partId) => partId !== part.id),
    }))
  }

  function startEditing(record: MaintenanceRecord) {
    setForm(formFromRecord(record))
    setEditingId(record.id)
    setNewPartName('')
    setError('')
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function cancelEditing() {
    setForm(createEmptyForm())
    setEditingId(null)
    setNewPartName('')
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeVehicle) return

    const odometerKm = parsePositiveNumber(form.odometerKm)
    const totalPrice = parseOptionalNonNegativeNumber(form.totalPrice)

    if (form.date === '') {
      setError('Vyplňte datum.')
      return
    }
    if (odometerKm === null) {
      setError('Stav tachometru musí být kladné číslo.')
      return
    }
    if (totalPrice === undefined) {
      setError('Cena musí být číslo (nebo ji nechte prázdnou).')
      return
    }
    if (form.partIds.length === 0 && form.description.trim() === '') {
      setError('Vyberte alespoň jeden díl, nebo napište popis práce.')
      return
    }

    const data = {
      vehicleId: activeVehicle.id,
      date: form.date,
      odometerKm,
      category: form.category,
      partIds: form.partIds,
      description: form.description.trim(),
      totalPrice,
      provider: form.provider.trim(),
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
    if (window.confirm('Opravdu smazat tento servisní záznam?')) {
      deleteRecord(id)
      if (editingId === id) cancelEditing()
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight">Servis</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {activeVehicle.make} {activeVehicle.model}
      </p>
      <MaintenanceTabs />

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Počet záznamů
          </p>
          <p className="mt-2 text-3xl font-semibold">{vehicleRecords.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Celkem utraceno (záznamy s cenou)
          </p>
          <p className="mt-2 text-3xl font-semibold">{formatNumber(totalSpent, 0)} Kč</p>
        </div>
      </section>

      <section
        ref={formRef}
        className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <h2 className="text-xl font-semibold">
          {editingId !== null ? 'Upravit servisní záznam' : 'Přidat servisní záznam'}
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
            <Field label="Druh">
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => updateField('category', e.target.value as MaintenanceCategory)}
              >
                {Object.entries(maintenanceCategoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Servis / kdo práci dělal">
              <input
                className={inputClass}
                value={form.provider}
                onChange={(e) => updateField('provider', e.target.value)}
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
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Co se dělalo
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
                           {parts.map((part) => (
                <div key={part.id} className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-blue-600"
                      checked={form.partIds.includes(part.id)}
                      onChange={() => togglePart(part.id)}
                    />
                    {part.name}
                  </label>
                  {part.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomPart(part)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Smazat
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                className={inputClass}
                placeholder="Vlastní díl nebo úkon…"
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                onKeyDown={handleCustomPartKeyDown}
              />
              <button
                type="button"
                onClick={handleAddCustomPart}
                className="shrink-0 rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
              >
                Přidat díl
              </button>
            </div>
          </div>

          <Field label="Popis (volitelný, u opravy doporučený)">
            <textarea
              rows={3}
              className={inputClass}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </Field>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId !== null ? 'Uložit změny' : 'Přidat záznam'}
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

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Historie servisu</h2>
        {vehicleRecords.length === 0 && (
          <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Zatím tu nic není.</p>
          </div>
        )}
        {vehicleRecords.map((record) => (
          <div key={record.id} className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {formatDateString(record.date)} · {formatNumber(record.odometerKm, 0)} km ·{' '}
                  {maintenanceCategoryLabels[record.category]}
                </p>
                {record.partIds.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {record.partIds.map((partId) => (
                      <span
                        key={partId}
                        className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium dark:bg-neutral-800"
                      >
                        {partNames.get(partId) ?? 'Neznámý díl'}
                      </span>
                    ))}
                  </div>
                )}
                {record.description && <p className="mt-2 text-sm">{record.description}</p>}
                {record.provider && (
                  <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    {record.provider}
                  </p>
                )}
              </div>
              <div className="text-right">
                {record.totalPrice !== null && (
                  <p className="whitespace-nowrap text-lg font-semibold">
                    {formatNumber(record.totalPrice, 0)} Kč
                  </p>
                )}
                <div className="mt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => startEditing(record)}
                    className="text-xs font-medium text-blue-600 hover:underline"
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
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}