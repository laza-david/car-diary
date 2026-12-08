import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ALL_COST_GROUPS, buildCostItems, getAvailableYears } from '../../lib/expenseStats'
import { formatDateString, formatNumber, todayAsInputValue } from '../../lib/format'
import { buildYearReport } from '../../lib/yearReport'
import { costGroupLabels, expenseCategoryLabels } from '../expenses/expenseLabels'
import { useExpenses } from '../expenses/expenseContext'
import { useFuelRecords } from '../fuel/fuelContext'
import { useVehicles } from '../garage/vehicleContext'
import { useMaintenanceRecords } from '../maintenance/maintenanceContext'

const monthNames = [
  'Leden',
  'Únor',
  'Březen',
  'Duben',
  'Květen',
  'Červen',
  'Červenec',
  'Srpen',
  'Září',
  'Říjen',
  'Listopad',
  'Prosinec',
]

function formatMoney(value: number): string {
  return `${formatNumber(value, 0)} Kč`
}

// The report is always light, like a sheet of paper, even when the app is in dark mode
function SummaryBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 p-4">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  )
}

export default function ReportPage() {
  const { activeVehicle } = useVehicles()
  const { records: fuelRecords } = useFuelRecords()
  const { records: maintenanceRecords, parts } = useMaintenanceRecords()
  const { records: expenseRecords } = useExpenses()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => new Date())
  const [selectedYear, setSelectedYear] = useState<number | null>(() => {
    const fromLink = Number(searchParams.get('year'))
    return Number.isInteger(fromLink) && fromLink > 0 ? fromLink : null
  })

  if (!activeVehicle) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Roční report</h1>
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
  const availableYears = getAvailableYears(
    buildCostItems({ vehicleId, fuelRecords, maintenanceRecords, expenseRecords }),
  )
  const yearOptions = availableYears.length > 0 ? availableYears : [today.getFullYear()]
  const year =
    selectedYear !== null && yearOptions.includes(selectedYear) ? selectedYear : yearOptions[0]

  const report = buildYearReport({
    vehicleId,
    year,
    today,
    fuelRecords,
    maintenanceRecords,
    expenseRecords,
  })
  const { costs } = report

  const partNames = new Map(parts.map((part) => [part.id, part.name]))
  const monthTotals = costs.monthly.map((item) => item.fuel + item.maintenance + item.other)
  const biggestMonth = Math.max(...monthTotals, 0)
  const sumFuel = costs.monthly.reduce((sum, item) => sum + item.fuel, 0)
  const sumMaintenance = costs.monthly.reduce((sum, item) => sum + item.maintenance, 0)
  const sumOther = costs.monthly.reduce((sum, item) => sum + item.other, 0)

  const breakdown = ALL_COST_GROUPS.map((group) => ({ group, amount: costs.byGroup[group] }))
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const vehicleDetails = [
    activeVehicle.generation,
    activeVehicle.year,
    activeVehicle.engine,
    activeVehicle.registrationNumber,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="max-w-3xl">
      <div className="print:hidden">
        <Link to="/expenses" className="text-sm font-medium text-blue-600 hover:underline">
          ← Zpět na Výdaje
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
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
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Uložit jako PDF / vytisknout
          </button>
        </div>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          V okně tisku, které se otevře, vyberte jako tiskárnu „Uložit jako PDF“.
        </p>
      </div>

      <article className="mt-6 rounded-3xl bg-white p-8 text-neutral-900 shadow-sm print:mt-0 print:rounded-none print:p-0 print:shadow-none">
        <header className="border-b border-neutral-200 pb-4">
          <p className="text-xs uppercase tracking-wide text-neutral-500">
            Car Diary · roční přehled
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {activeVehicle.make} {activeVehicle.model} · {year}
          </h1>
          {vehicleDetails && <p className="mt-1 text-sm text-neutral-500">{vehicleDetails}</p>}
          <p className="mt-1 text-xs text-neutral-400">
            Vytvořeno {formatDateString(todayAsInputValue())}
          </p>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 print:break-inside-avoid">
          <SummaryBox label="Výdaje celkem" value={formatMoney(costs.total)} />
          <SummaryBox
            label="Průměr za měsíc"
            value={costs.averagePerMonth !== null ? formatMoney(costs.averagePerMonth) : '—'}
          />
          <SummaryBox
            label="Ujeto (podle zápisů)"
            value={report.distanceKm !== null ? `${formatNumber(report.distanceKm, 0)} km` : '—'}
          />
          <SummaryBox
            label="Natankováno"
            value={`${formatNumber(report.fuelLiters, 1)} l`}
          />
          <SummaryBox
            label="Průměrná spotřeba"
            value={
              report.averageConsumption !== null
                ? `${formatNumber(report.averageConsumption, 2)} l/100 km`
                : '—'
            }
          />
          <SummaryBox
            label="Cena za kilometr (přibližně)"
            value={report.costPerKm !== null ? `${formatNumber(report.costPerKm, 2)} Kč/km` : '—'}
          />
        </section>

        <section className="mt-8 print:break-inside-avoid">
          <h2 className="text-base font-semibold">Výdaje po měsících</h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-xs text-neutral-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Měsíc</th>
                <th className="py-2 pr-3 text-right font-medium">Palivo</th>
                <th className="py-2 pr-3 text-right font-medium">Servis</th>
                <th className="py-2 pr-3 text-right font-medium">Ostatní</th>
                <th className="py-2 pr-3 text-right font-medium">Celkem</th>
                <th className="w-24 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {costs.monthly.map((item, index) => (
                <tr key={item.month} className="border-t border-neutral-100">
                  <td className="py-1.5 pr-3">{monthNames[index]}</td>
                  <td className="py-1.5 pr-3 text-right">{formatNumber(item.fuel, 0)}</td>
                  <td className="py-1.5 pr-3 text-right">{formatNumber(item.maintenance, 0)}</td>
                  <td className="py-1.5 pr-3 text-right">{formatNumber(item.other, 0)}</td>
                  <td className="py-1.5 pr-3 text-right font-medium">
                    {formatNumber(monthTotals[index], 0)}
                  </td>
                  <td className="py-1.5">
                    <div className="h-2 rounded-full bg-neutral-100">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{
                          width: biggestMonth > 0 ? `${(monthTotals[index] / biggestMonth) * 100}%` : '0%',
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 border-neutral-300 font-semibold">
                <td className="py-2 pr-3">Celkem (Kč)</td>
                <td className="py-2 pr-3 text-right">{formatNumber(sumFuel, 0)}</td>
                <td className="py-2 pr-3 text-right">{formatNumber(sumMaintenance, 0)}</td>
                <td className="py-2 pr-3 text-right">{formatNumber(sumOther, 0)}</td>
                <td className="py-2 pr-3 text-right">{formatNumber(costs.total, 0)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </section>

        {breakdown.length > 0 && (
          <section className="mt-8 print:break-inside-avoid">
            <h2 className="text-base font-semibold">Podle kategorií</h2>
            <div className="mt-3 space-y-3">
              {breakdown.map(({ group, amount }) => {
                const share = (amount / costs.total) * 100
                return (
                  <div key={group}>
                    <div className="flex justify-between text-sm">
                      <span>{costGroupLabels[group]}</span>
                      <span className="font-medium">
                        {formatMoney(amount)} · {formatNumber(share, 0)} %
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-neutral-100">
                      <div className="h-2 rounded-full bg-blue-600" style={{ width: `${share}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {report.maintenanceRecords.length > 0 && (
          <section className="mt-8">
            <h2 className="text-base font-semibold">Servis a opravy</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-neutral-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Datum</th>
                  <th className="py-2 pr-3 font-medium">Tachometr</th>
                  <th className="py-2 pr-3 font-medium">Co se dělalo</th>
                  <th className="py-2 text-right font-medium">Cena</th>
                </tr>
              </thead>
              <tbody>
                {report.maintenanceRecords.map((record) => {
                  const names = record.partIds.map((id) => partNames.get(id) ?? 'Neznámý díl')
                  const what = [names.join(', '), record.description, record.provider]
                    .filter(Boolean)
                    .join(' · ')
                  return (
                    <tr key={record.id} className="border-t border-neutral-100 align-top print:break-inside-avoid">
                      <td className="whitespace-nowrap py-1.5 pr-3">{formatDateString(record.date)}</td>
                      <td className="whitespace-nowrap py-1.5 pr-3">
                        {formatNumber(record.odometerKm, 0)} km
                      </td>
                      <td className="py-1.5 pr-3">{what || '—'}</td>
                      <td className="whitespace-nowrap py-1.5 text-right">
                        {record.totalPrice !== null ? formatMoney(record.totalPrice) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        )}

        {report.expenseRecords.length > 0 && (
          <section className="mt-8">
            <h2 className="text-base font-semibold">Ostatní výdaje</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-neutral-500">
                <tr>
                  <th className="py-2 pr-3 font-medium">Datum</th>
                  <th className="py-2 pr-3 font-medium">Kategorie</th>
                  <th className="py-2 pr-3 font-medium">Poznámka</th>
                  <th className="py-2 text-right font-medium">Částka</th>
                </tr>
              </thead>
              <tbody>
                {report.expenseRecords.map((record) => (
                  <tr key={record.id} className="border-t border-neutral-100 print:break-inside-avoid">
                    <td className="whitespace-nowrap py-1.5 pr-3">{formatDateString(record.date)}</td>
                    <td className="py-1.5 pr-3">{expenseCategoryLabels[record.category]}</td>
                    <td className="py-1.5 pr-3">{record.note || '—'}</td>
                    <td className="whitespace-nowrap py-1.5 text-right">
                      {formatMoney(record.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <footer className="mt-10 border-t border-neutral-200 pt-4 text-xs text-neutral-400">
          Údaje vycházejí z toho, co je zapsáno v aplikaci Car Diary. Ujeté kilometry a cena za
          kilometr se počítají ze zapsaných stavů tachometru, takže jsou přibližné.
        </footer>
      </article>
    </div>
  )
}