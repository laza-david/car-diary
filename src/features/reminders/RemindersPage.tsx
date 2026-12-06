import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { buildReminderItems } from '../../lib/deadlines'
import { formatDateString, formatNumber, todayAsInputValue } from '../../lib/format'
import { parseOptionalNonNegativeNumber } from '../../lib/numbers'
import type { Deadline, DeadlineKind } from '../../types/deadline'
import { useVehicles } from '../garage/vehicleContext'
import { usePartStatuses } from '../maintenance/usePartStatuses'
import { useDeadlines } from './deadlineContext'
import {
  describeDays,
  describePartRemaining,
  reminderLevelClasses,
  reminderLevelLabels,
} from './reminderText'

const kindLabels: Record<DeadlineKind, string> = {
  stk: 'STK',
  emissions: 'Emise',
  insurance: 'Pojištění',
  'road-tax': 'Silniční daň',
  other: 'Ostatní',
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

function createEmptyForm() {
  return {
    kind: 'stk' as DeadlineKind,
    title: '',
    dueDate: '',
    repeatMonths: '',
    note: '',
  }
}

type FormState = ReturnType<typeof createEmptyForm>

// Fills the form with the data of an existing deadline (numbers become text)
function formFromDeadline(deadline: Deadline): FormState {
  return {
    kind: deadline.kind,
    title: deadline.title,
    dueDate: deadline.dueDate,
    repeatMonths: deadline.repeatMonths === null ? '' : String(deadline.repeatMonths),
    note: deadline.note,
  }
}

export default function RemindersPage() {
  const { activeVehicle } = useVehicles()
  const { deadlines, addDeadline, updateDeadline, markDone, deleteDeadline } = useDeadlines()
  const { statuses, today } = usePartStatuses()
  const [form, setForm] = useState<FormState>(createEmptyForm)
  // The id of the deadline being edited, null when a new deadline is being added
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLElement>(null)

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Termíny</h1>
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
  const items = buildReminderItems({ deadlines, partStatuses: statuses, vehicleId, today })
  const overdueCount = items.filter((item) => item.level === 'overdue').length
  const soonCount = items.filter((item) => item.level === 'soon').length
  const completedDeadlines = deadlines.filter(
    (item) => item.vehicleId === vehicleId && item.completed,
  )

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEditing(deadline: Deadline) {
    setForm(formFromDeadline(deadline))
    setEditingId(deadline.id)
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

    // For ready-made types the title can stay empty, the type name is used
    const title = form.title.trim() || (form.kind !== 'other' ? kindLabels[form.kind] : '')
    const repeatMonths = parseOptionalNonNegativeNumber(form.repeatMonths)

    if (title === '') {
      setError('Zadejte název termínu.')
      return
    }
    if (form.dueDate === '') {
      setError('Vyplňte datum termínu.')
      return
    }
    if (
      repeatMonths === undefined ||
      (repeatMonths !== null && (repeatMonths <= 0 || !Number.isInteger(repeatMonths)))
    ) {
      setError('Opakování musí být celé kladné číslo (počet měsíců), nebo pole nechte prázdné.')
      return
    }

    const data = {
      vehicleId,
      title,
      kind: form.kind,
      dueDate: form.dueDate,
      repeatMonths,
      note: form.note.trim(),
    }

    if (editingId !== null) {
      updateDeadline(editingId, data)
    } else {
      addDeadline(data)
    }
    setForm(createEmptyForm())
    setEditingId(null)
    setError('')
  }

  function handleDone(deadline: Deadline) {
    markDone(deadline.id, todayAsInputValue())
  }

  function handleDelete(id: string) {
    if (window.confirm('Opravdu smazat tento termín?')) {
      deleteDeadline(id)
      if (editingId === id) cancelEditing()
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight">Termíny</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {activeVehicle.make} {activeVehicle.model}
      </p>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Po termínu</p>
          <p className="mt-2 text-3xl font-semibold">{overdueCount}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Brzy</p>
          <p className="mt-2 text-3xl font-semibold">{soonCount}</p>
        </div>
      </section>

      <section className="mt-6 space-y-3">
        {items.length === 0 && (
          <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Žádné termíny ani díly k řešení. Přidejte termín níže, nebo nastavte intervaly dílů ve
              Stavu dílů.
            </p>
          </div>
        )}

        {items.map((item) => {
          if (item.type === 'part') {
            const { status } = item
            return (
              <div
                key={`part-${status.part.id}`}
                className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold">{status.part.name}</h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      Výměna podle intervalu
                      {status.kmSinceLast !== null &&
                        ` · od výměny ${formatNumber(status.kmSinceLast, 0)} km`}
                    </p>
                    <p className="mt-1 text-sm">{describePartRemaining(status)}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${reminderLevelClasses[item.level]}`}
                  >
                    {reminderLevelLabels[item.level]}
                  </span>
                </div>
                <Link
                  to="/maintenance/parts"
                  className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
                >
                  Otevřít Stav dílů
                </Link>
              </div>
            )
          }

          const { deadline, daysLeft } = item
          const lastDone = deadline.completedDates[deadline.completedDates.length - 1]
          return (
            <div
              key={`deadline-${deadline.id}`}
              className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">{deadline.title}</h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {kindLabels[deadline.kind]} · {formatDateString(deadline.dueDate)}
                  </p>
                  <p className="mt-1 text-sm">{describeDays(daysLeft)}</p>
                  {deadline.repeatMonths !== null && (
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      Opakuje se po {deadline.repeatMonths} měs.
                    </p>
                  )}
                  {lastDone && (
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                      Naposledy hotovo: {formatDateString(lastDone)}
                    </p>
                  )}
                  {deadline.note && <p className="mt-2 text-sm">{deadline.note}</p>}
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${reminderLevelClasses[item.level]}`}
                >
                  {reminderLevelLabels[item.level]}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleDone(deadline)}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Hotovo
                </button>
                <button
                  type="button"
                  onClick={() => startEditing(deadline)}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Upravit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(deadline.id)}
                  className="text-sm font-medium text-red-600 hover:underline"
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
        className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <h2 className="text-xl font-semibold">
          {editingId !== null ? 'Upravit termín' : 'Přidat termín'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Typ">
              <select
                className={inputClass}
                value={form.kind}
                onChange={(e) => updateField('kind', e.target.value as DeadlineKind)}
              >
                {Object.entries(kindLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={form.kind === 'other' ? 'Název *' : 'Název (nepovinný)'}>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
              />
            </Field>
            <Field label="Termín (datum)">
              <input
                type="date"
                className={inputClass}
                value={form.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
              />
            </Field>
            <Field label="Opakovat po (měsíce, nepovinné)">
              <input
                className={inputClass}
                inputMode="numeric"
                value={form.repeatMonths}
                onChange={(e) => updateField('repeatMonths', e.target.value)}
              />
            </Field>
          </div>
          <Field label="Poznámka">
            <input
              className={inputClass}
              value={form.note}
              onChange={(e) => updateField('note', e.target.value)}
            />
          </Field>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId !== null ? 'Uložit změny' : 'Přidat termín'}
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

      {completedDeadlines.length > 0 && (
        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
          <h2 className="text-xl font-semibold">Splněné termíny</h2>
          <div className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800">
            {completedDeadlines.map((deadline) => (
              <div key={deadline.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium">{deadline.title}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Termín {formatDateString(deadline.dueDate)}
                    {deadline.completedDates.length > 0 &&
                      ` · hotovo ${formatDateString(
                        deadline.completedDates[deadline.completedDates.length - 1],
                      )}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(deadline.id)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Smazat
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}