import type { CostGroup } from '../../lib/expenseStats'
import type { ExpenseCategory } from '../../types/expense'

export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  insurance: 'Pojištění',
  'road-tax': 'Silniční daň',
  parking: 'Parkování',
  washing: 'Mytí a péče',
  tolls: 'Dálniční známka a mýto',
  accessories: 'Příslušenství',
  other: 'Ostatní',
}

export const costGroupLabels: Record<CostGroup, string> = {
  fuel: 'Palivo',
  maintenance: 'Servis a opravy',
  ...expenseCategoryLabels,
}