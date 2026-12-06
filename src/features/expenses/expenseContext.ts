import { createContext, useContext } from 'react'
import type { ExpenseRecord, NewExpenseRecord } from '../../types/expense'

export type ExpenseContextValue = {
  records: ExpenseRecord[]
  addRecord: (data: NewExpenseRecord) => void
  updateRecord: (id: string, data: NewExpenseRecord) => void
  deleteRecord: (id: string) => void
  deleteRecordsForVehicle: (vehicleId: string) => void
}

export const ExpenseContext = createContext<ExpenseContextValue | null>(null)

export function useExpenses(): ExpenseContextValue {
  const value = useContext(ExpenseContext)
  if (!value) {
    throw new Error('useExpenses must be used inside ExpenseProvider')
  }
  return value
}