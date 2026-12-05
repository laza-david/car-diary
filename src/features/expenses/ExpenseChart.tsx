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

const monthLabels = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro']

export default function ExpenseChart({ monthly, year }: { monthly: MonthlyCosts[]; year: number }) {
  const data = monthly.map((item) => ({
    label: monthLabels[item.month - 1],
    fuel: item.fuel,
    maintenance: item.maintenance,
    other: item.other,
  }))
  const hasData = monthly.some((item) => item.fuel + item.maintenance + item.other > 0)

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900">
      <h2 className="text-base font-semibold">Výdaje po měsících, {year}</h2>
      {!hasData ? (
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
          V tomto roce zatím nejsou žádné výdaje.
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
              <Tooltip formatter={(value) => `${formatNumber(Number(value), 0)} Kč`} />
              <Legend />
              <Bar dataKey="fuel" name="Palivo" stackId="costs" fill="#2563eb" />
              <Bar dataKey="maintenance" name="Servis" stackId="costs" fill="#f59e0b" />
              <Bar dataKey="other" name="Ostatní" stackId="costs" fill="#a3a3a3" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}