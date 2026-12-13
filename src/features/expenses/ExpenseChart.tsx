import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyCosts } from '../../lib/expenseStats'
import { formatNumber } from '../../lib/format'
import {
  tooltipContentStyle,
  tooltipItemStyle,
  tooltipLabelStyle,
} from '../../lib/chartTooltipStyles'

const monthLabels = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro']

type View = 'all' | 'fuel' | 'maintenance' | 'other'

const viewOptions: { view: View; label: string }[] = [
  { view: 'all', label: 'Celkem' },
  { view: 'fuel', label: 'Palivo' },
  { view: 'maintenance', label: 'Servis' },
  { view: 'other', label: 'Ostatní' },
]

export default function ExpenseChart({ monthly, year }: { monthly: MonthlyCosts[]; year: number }) {
  const [view, setView] = useState<View>('all')

  const showFuel = view === 'all' || view === 'fuel'
  const showMaintenance = view === 'all' || view === 'maintenance'
  const showOther = view === 'all' || view === 'other'

  const data = monthly.map((item) => ({
    label: monthLabels[item.month - 1],
    fuel: item.fuel,
    maintenance: item.maintenance,
    other: item.other,
  }))
  const hasData = monthly.some(
    (item) =>
      (showFuel ? item.fuel : 0) +
        (showMaintenance ? item.maintenance : 0) +
        (showOther ? item.other : 0) >
      0,
  )

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Výdaje po měsících, {year}</h2>
        <div className="inline-flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
          {viewOptions.map((option) => (
            <button
              key={option.view}
              type="button"
              onClick={() => setView(option.view)}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                view === option.view
                  ? 'bg-white shadow-sm dark:bg-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
          {view === 'all'
            ? 'V tomto roce zatím nejsou žádné výdaje.'
            : 'V tomto roce zatím nejsou žádné výdaje v této kategorii.'}
        </p>
      ) : (
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#a3a3a3" strokeOpacity={0.25} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#737373' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => formatNumber(value, 0)}
                tick={{ fontSize: 11, fill: '#737373' }}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip
                formatter={(value) => `${formatNumber(Number(value), 0)} Kč`}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
              {view === 'all' && <Legend />}
              {showFuel && <Bar dataKey="fuel" name="Palivo" stackId="costs" fill="#2563eb" />}
              {showMaintenance && (
                <Bar dataKey="maintenance" name="Servis" stackId="costs" fill="#f59e0b" />
              )}
              {showOther && <Bar dataKey="other" name="Ostatní" stackId="costs" fill="#a3a3a3" />}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}