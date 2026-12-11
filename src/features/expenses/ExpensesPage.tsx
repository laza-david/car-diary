import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ALL_COST_GROUPS,
  buildCostItems,
  calculateCostPerKm,
  calculateFuelCosts,
  calculateTotalCosts,
  calculateYearStats,
  getAvailableYears,
} from '../../lib/expenseStats'
import { formatDateString, formatNumber, todayAsInputValue } from '../../lib/format'
import { parsePositiveNumber } from '../../lib/numbers'
import { calculateTrackedDistanceKm } from '../../lib/trackedDistance'
import type { ExpenseCategory, ExpenseRecord } from '../../types/expense'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from '../maintenance/maintenanceContext'
import ExpenseChart from './ExpenseChart'
import { useExpenses } from './expenseContext'
import { costGroupLabels, expenseCategoryLabels } from './expenseLabels'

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

function createEmptyForm() {
  return {
    date: todayAsInputValue(),
    category: 'insurance' as ExpenseCategory,
    amount: '',
    note: '',
  }
}

type FormState = ReturnType<typeof createEmptyForm>

// Fills the form with the data of an existing expense (the amount becomes text)
function formFromRecord(record: ExpenseRecord): FormState {
  return {
    date: record.date,
    category: record.category,
    amount: String(record.amount),
    note: record.note,
  }
}

export default function ExpensesPage() {
  const { activeVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords } = useMaintenanceRecords()
  const { records: expenseRecords, addRecord, updateRecord, deleteRecord } = useExpenses()
  const [today] = useState(() => new Date())
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [form, setForm] = useState<FormState>(createEmptyForm)
  // The id of the expense being edited, null when a new expense is being added
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLElement>(null)

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Výdaje</h1>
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
  const costItems = buildCostItems({ vehicleId, fuelRecords, maintenanceRecords, expenseRecords })
  const availableYears = getAvailableYears(costItems)
  const currentYear = today.getFullYear()
  const yearOptions = availableYears.length > 0 ? availableYears : [currentYear]
  const year =
    selectedYear !== null && yearOptions.includes(selectedYear) ? selectedYear : yearOptions[0]

  const yearStats = calculateYearStats(costItems, year, today)
  const allTimeTotal = calculateTotalCosts(costItems)
  const trackedDistanceKm = calculateTrackedDistanceKm([
    activeVehicle.startOdometerKm,
    ...fuelRecords.filter((r) => r.vehicleId === vehicleId).map((r) => r.odometerKm),
    ...maintenanceRecords.filter((r) => r.vehicleId === vehicleId).map((r) => r.odometerKm),
  ])
  const costPerKm = calculateCostPerKm(calculateFuelCosts(costItems), trackedDistanceKm)

  const breakdown = ALL_COST_GROUPS.map((group) => ({
    group,
    amount: yearStats.byGroup[group],
  }))
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const vehicleExpenses = expenseRecords
    .filter((record) => record.vehicleId === vehicleId)
    .sort((a, b) => b.date.localeCompare(a.date))

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEditing(record: ExpenseRecord) {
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
    const amount = parsePositiveNumber(form.amount)

    if (form.date === '') {
      setError('Vyplňte datum.')
      return
    }
    if (amount === null) {
      setError('Částka musí být kladné číslo.')
      return
    }

    const data = {
      vehicleId,
      date: form.date,
      category: form.category,
      amount,
      note: form.note.trim(),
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
    if (window.confirm('Opravdu smazat tento výdaj?')) {
      deleteRecord(id)
      if (editingId === id) cancelEditing()
    }
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Výdaje</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {activeVehicle.make} {activeVehicle.model}
          </p>
        </div>
        <select
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          value={year}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
        >
          {yearOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <StatCard label={`Výdaje v roce ${year}`} value={formatMoney(yearStats.total)} />
        <StatCard
          label="Průměr za měsíc"
          value={yearStats.averagePerMonth !== null ? formatMoney(yearStats.averagePerMonth) : '—'}
          hint="Počítá se od prvního měsíce se zápisem v tomto roce."
        />
        <StatCard
          label="Provozní náklady celkem"
          value={formatMoney(allTimeTotal)}
          hint="Palivo, servis a ostatní výdaje za celou dobu."
        />
        <StatCard
          label="Cena za kilometr"
          value={costPerKm !== null ? `${formatNumber(costPerKm, 2)} Kč/km` : '—'}
          hint={
            costPerKm !== null
              ? 'Výdaje za palivo děleno ujetými km ze zápisů. Údaj je přibližný.'
              : 'Zobrazí se, jakmile aplikace zná dva různé stavy tachometru.'
          }
        />
        {activeVehicle.purchasePrice !== null && (
          <StatCard
            label="Včetně pořizovací ceny auta"
            value={formatMoney(allTimeTotal + activeVehicle.purchasePrice)}
            hint={`Provozní náklady + cena při koupi (${formatMoney(activeVehicle.purchasePrice)}).`}
          />
        )}
      </section>
      <div className="mt-6 flex justify-end">
        <Link
          to={`/report?year=${year}`}
          className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Roční report (PDF)
        </Link>
      </div>
      <section className="mt-6">
        <ExpenseChart monthly={yearStats.monthly} year={year} />
      </section>

      <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
        <h2 className="text-base font-semibold">Podle kategorií, {year}</h2>
        {breakdown.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            V tomto roce zatím nejsou žádné výdaje.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {breakdown.map(({ group, amount }) => {
              const share = (amount / yearStats.total) * 100
              return (
                <div key={group}>
                  <div className="flex justify-between text-sm">
                    <span>{costGroupLabels[group]}</span>
                    <span className="font-medium">
                      {formatMoney(amount)} · {formatNumber(share, 0)} %
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section
        ref={formRef}
        className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <h2 className="text-xl font-semibold">
          {editingId !== null ? 'Upravit výdaj' : 'Přidat výdaj'}
        </h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Palivo a servis se sem započítávají samy z tankování a servisu.
        </p>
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
            <Field label="Kategorie">
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => updateField('category', e.target.value as ExpenseCategory)}
              >
                {Object.entries(expenseCategoryLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Částka (Kč)">
              <input
                className={inputClass}
                inputMode="decimal"
                value={form.amount}
                onChange={(e) => updateField('amount', e.target.value)}
              />
            </Field>
            <Field label="Poznámka">
              <input
                className={inputClass}
                value={form.note}
                onChange={(e) => updateField('note', e.target.value)}
              />
            </Field>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId !== null ? 'Uložit změny' : 'Přidat výdaj'}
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
        <h2 className="text-xl font-semibold">Ruční výdaje</h2>
        {vehicleExpenses.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">Zatím tu nic není.</p>
        ) : (
          <div className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800">
            {vehicleExpenses.map((record) => (
              <div key={record.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium">{expenseCategoryLabels[record.category]}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {formatDateString(record.date)}
                    {record.note && ` · ${record.note}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="whitespace-nowrap text-sm font-semibold">
                    {formatMoney(record.amount)}
                  </p>
                  <div className="flex justify-end gap-3">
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
            ))}
          </div>
        )}
      </section>
    </div>
  )
}