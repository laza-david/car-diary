import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { FuelRecordWithStats } from '../../lib/fuelConsumption'
import { formatNumber } from '../../lib/format'
import {
  tooltipContentStyle,
  tooltipItemStyle,
  tooltipLabelStyle,
} from '../../lib/chartTooltipStyles'

type ChartPoint = { time: number; value: number }

// A date like "2026-01-15" becomes a number of milliseconds, so the chart can place it on a real time axis
function toTime(date: string): number {
  return new Date(date).getTime()
}

function formatDate(time: number): string {
  return new Date(time).toLocaleDateString('cs-CZ', { timeZone: 'UTC' })
}

function sortByTime(points: ChartPoint[]): ChartPoint[] {
  return [...points].sort((a, b) => a.time - b.time)
}

type ChartCardProps = {
  title: string
  unit: string
  digits: number
  data: ChartPoint[]
  emptyHint: string
  wide?: boolean
}

function ChartCard({ title, unit, digits, data, emptyHint, wide }: ChartCardProps) {
  return (
    <div
      className={`rounded-3xl bg-white p-6 shadow-sm dark:bg-neutral-900 ${
        wide ? 'lg:col-span-2' : ''
      }`}
    >
      <h3 className="text-base font-semibold">{title}</h3>
      {data.length < 2 ? (
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">{emptyHint}</p>
      ) : (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#a3a3a3" strokeOpacity={0.25} vertical={false} />
              <XAxis
                dataKey="time"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={formatDate}
                tick={{ fontSize: 11, fill: '#737373' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(value: number) => formatNumber(value, digits)}
                tick={{ fontSize: 11, fill: '#737373' }}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip
                labelFormatter={(label) => formatDate(Number(label))}
                formatter={(value) => `${formatNumber(Number(value), digits)} ${unit}`}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
              <Line
                type="monotone"
                dataKey="value"
                name={title}
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default function FuelCharts({ stats }: { stats: FuelRecordWithStats[] }) {
  // Only records that closed a measured interval have a consumption value
  const consumptionData = sortByTime(
    stats.flatMap(({ record, consumptionPer100Km }) =>
      consumptionPer100Km === null
        ? []
        : [{ time: toTime(record.date), value: consumptionPer100Km }],
    ),
  )
  const priceData = sortByTime(
    stats.map(({ record }) => ({ time: toTime(record.date), value: record.pricePerLiter })),
  )
  const odometerData = sortByTime(
    stats.map(({ record }) => ({ time: toTime(record.date), value: record.odometerKm })),
  )

  return (
    <section className="mt-6 grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Spotřeba"
        unit="l/100 km"
        digits={2}
        data={consumptionData}
        emptyHint="Graf se zobrazí po třech tankováních do plna."
      />
      <ChartCard
        title="Cena paliva"
        unit="Kč/l"
        digits={2}
        data={priceData}
        emptyHint="Graf se zobrazí po dvou tankováních."
      />
      <ChartCard
        title="Nájezd"
        unit="km"
        digits={0}
        data={odometerData}
        emptyHint="Graf se zobrazí po dvou tankováních."
        wide
      />
    </section>
  )
}