import type { ExpenseRecord } from '../types/expense'

const EXPENSE_RECORDS_KEY = 'car-diary:expense-records'

export function loadExpenseRecords(): ExpenseRecord[] {
  try {
    const raw = localStorage.getItem(EXPENSE_RECORDS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ExpenseRecord[]) : []
  } catch {
    return []
  }
}

export function saveExpenseRecords(records: ExpenseRecord[]): void {
  localStorage.setItem(EXPENSE_RECORDS_KEY, JSON.stringify(records))
}