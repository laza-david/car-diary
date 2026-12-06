import type { TimelineEntry } from '../../lib/timeline'
import { expenseCategoryLabels } from '../expenses/expenseLabels'
import { maintenanceCategoryLabels } from '../maintenance/maintenanceLabels'

// All text of an entry that the user can search in
export function getEntrySearchText(entry: TimelineEntry, partNames: Map<string, string>): string {
  switch (entry.type) {
    case 'fuel': {
      const record = entry.record
      return ['Tankování', record.station, String(record.odometerKm), entry.date].join(' ')
    }
    case 'maintenance': {
      const record = entry.record
      const names = record.partIds.map((id) => partNames.get(id) ?? '')
      return [
        'Servis',
        maintenanceCategoryLabels[record.category],
        record.provider,
        record.description,
        ...names,
        String(record.odometerKm),
        entry.date,
      ].join(' ')
    }
    case 'expense': {
      const record = entry.record
      return ['Výdaj', expenseCategoryLabels[record.category], record.note, entry.date].join(' ')
    }
    case 'deadline-done':
      return ['Termín', 'hotovo', entry.deadline.title, entry.date].join(' ')
  }
}