import { Check, Fuel, Wallet, Wrench, type LucideIcon } from 'lucide-react'
import { formatDateString, formatNumber } from '../../lib/format'
import type { TimelineEntry } from '../../lib/timeline'
import type { MaintenanceCategory } from '../../types/maintenance'
import { expenseCategoryLabels } from '../expenses/expenseLabels'

const maintenanceCategoryLabels: Record<MaintenanceCategory, string> = {
  maintenance: 'Údržba',
  repair: 'Oprava',
  other: 'Ostatní',
}

type EntryView = {
  Icon: LucideIcon
  color: string
  title: string
  subtitle: string
  amount: number | null
  odometerKm: number | null
}

function describeEntry(entry: TimelineEntry, partNames: Map<string, string>): EntryView {
  switch (entry.type) {
    case 'fuel': {
      const record = entry.record
      const details = [
        `${formatNumber(record.liters, 2)} l${record.isFullTank ? '' : ' (částečné)'}`,
        record.station,
      ]
      return {
        Icon: Fuel,
        color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
        title: 'Tankování',
        subtitle: details.filter(Boolean).join(' · '),
        amount: record.totalPrice,
        odometerKm: record.odometerKm,
      }
    }
    case 'maintenance': {
      const record = entry.record
      const names = record.partIds.map((id) => partNames.get(id) ?? 'Neznámý díl')
      return {
        Icon: Wrench,
        color: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
        title: names.length > 0 ? names.join(', ') : record.description || 'Servis',
        subtitle: [maintenanceCategoryLabels[record.category], record.provider]
          .filter(Boolean)
          .join(' · '),
        amount: record.totalPrice,
        odometerKm: record.odometerKm,
      }
    }
    case 'expense': {
      const record = entry.record
      return {
        Icon: Wallet,
        color: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
        title: expenseCategoryLabels[record.category],
        subtitle: record.note,
        amount: record.amount,
        odometerKm: null,
      }
    }
    case 'deadline-done':
      return {
        Icon: Check,
        color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
        title: `${entry.deadline.title} – hotovo`,
        subtitle: '',
        amount: null,
        odometerKm: null,
      }
  }
}

export default function TimelineEntryRow({
  entry,
  partNames,
}: {
  entry: TimelineEntry
  partNames: Map<string, string>
}) {
  const view = describeEntry(entry, partNames)

  return (
    <div className="flex items-center gap-4 py-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${view.color}`}
      >
        <view.Icon size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{view.title}</p>
        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
          {formatDateString(entry.date)}
          {view.odometerKm !== null && ` · ${formatNumber(view.odometerKm, 0)} km`}
          {view.subtitle && ` · ${view.subtitle}`}
        </p>
      </div>
      {view.amount !== null && (
        <p className="whitespace-nowrap text-sm font-semibold">
          {formatNumber(view.amount, 0)} Kč
        </p>
      )}
    </div>
  )
}