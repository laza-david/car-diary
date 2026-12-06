import { Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { TimelineEntry } from '../../lib/timeline'
import { filterTimeline, type TimelineEntryType } from '../../lib/timelineFilter'
import { useVehicles } from '../garage/vehicleContext'
import { getEntrySearchText } from './entrySearchText'
import TimelineEntryRow from './TimelineEntryRow'
import { useVehicleTimeline } from './useVehicleTimeline'

const typeOptions: { type: TimelineEntryType; label: string }[] = [
  { type: 'fuel', label: 'Tankování' },
  { type: 'maintenance', label: 'Servis' },
  { type: 'expense', label: 'Výdaje' },
  { type: 'deadline-done', label: 'Termíny' },
]

type MonthGroup = {
  // Like "2026-03"
  key: string
  label: string
  entries: TimelineEntry[]
}

function formatMonth(key: string): string {
  const [year, month] = key.split('-').map(Number)
  const text = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('cs-CZ', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// The entries must already be sorted by date, so one month is always one block
function groupByMonth(entries: TimelineEntry[]): MonthGroup[] {
  const groups: MonthGroup[] = []
  for (const entry of entries) {
    const key = entry.date.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last && last.key === key) {
      last.entries.push(entry)
    } else {
      groups.push({ key, label: formatMonth(key), entries: [entry] })
    }
  }
  return groups
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium ${
        active
          ? 'bg-blue-600 text-white'
          : 'bg-white text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
      }`}
    >
      {children}
    </button>
  )
}

export default function HistoryPage() {
  const { activeVehicle } = useVehicles()
  const { entries, partNames } = useVehicleTimeline()
  const [query, setQuery] = useState('')
  const [types, setTypes] = useState<TimelineEntryType[]>([])
  const [year, setYear] = useState<number | null>(null)

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Historie</h1>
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

  const years = [...new Set(entries.map((entry) => Number(entry.date.slice(0, 4))))].sort(
    (a, b) => b - a,
  )
  // If the chosen year no longer exists (for example after switching the vehicle), show all years
  const activeYear = year !== null && years.includes(year) ? year : null

  const filtered = filterTimeline(
    entries,
    { query, types, year: activeYear },
    (entry) => getEntrySearchText(entry, partNames),
  )
  const groups = groupByMonth(filtered)
  const hasFilters = query.trim() !== '' || types.length > 0 || activeYear !== null

  function toggleType(type: TimelineEntryType) {
    setTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    )
  }

  function resetFilters() {
    setQuery('')
    setTypes([])
    setYear(null)
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">Historie</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {activeVehicle.make} {activeVehicle.model}
      </p>

      <div className="relative mt-6">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          className="w-full rounded-2xl border border-neutral-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-600 dark:border-neutral-700 dark:bg-neutral-900"
          placeholder="Hledat v historii…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Chip active={types.length === 0} onClick={() => setTypes([])}>
          Vše
        </Chip>
        {typeOptions.map((option) => (
          <Chip
            key={option.type}
            active={types.includes(option.type)}
            onClick={() => toggleType(option.type)}
          >
            {option.label}
          </Chip>
        ))}
        {years.length > 1 && (
          <select
            className="rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            value={activeYear ?? ''}
            onChange={(e) => setYear(e.target.value === '' ? null : Number(e.target.value))}
          >
            <option value="">Všechny roky</option>
            {years.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
          <p className="text-neutral-500 dark:text-neutral-400">
            Zatím tu nic není. Záznamy se objeví, jakmile zapíšete tankování, servis, výdaj nebo
            splníte termín.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
            Zobrazeno {filtered.length} z {entries.length} záznamů
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-3 font-medium text-blue-600 hover:underline"
              >
                Zrušit filtry
              </button>
            )}
          </p>

          {filtered.length === 0 ? (
            <div className="mt-4 rounded-3xl bg-white p-8 shadow-sm dark:bg-neutral-900">
              <p className="text-neutral-500 dark:text-neutral-400">
                Nic neodpovídá hledání.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {groups.map((group) => (
                <section
                  key={group.key}
                  className="rounded-3xl bg-white px-6 pb-2 pt-5 shadow-sm dark:bg-neutral-900"
                >
                  <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
                    {group.label}
                  </h2>
                  <div className="mt-1 divide-y divide-neutral-100 dark:divide-neutral-800">
                    {group.entries.map((entry) => (
                      <TimelineEntryRow key={entry.id} entry={entry} partNames={partNames} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}