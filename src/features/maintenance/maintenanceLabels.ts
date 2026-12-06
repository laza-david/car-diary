import type { MaintenanceCategory } from '../../types/maintenance'

export const maintenanceCategoryLabels: Record<MaintenanceCategory, string> = {
  maintenance: 'Údržba',
  repair: 'Oprava',
  other: 'Ostatní',
}