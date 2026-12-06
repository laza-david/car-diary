import { useState, type ReactNode } from 'react'
import { loadExpenseRecords, saveExpenseRecords } from '../../data/expenseStorage'
import type { ExpenseRecord, NewExpenseRecord } from '../../types/expense'
import { ExpenseContext } from './expenseContext'

export default function ExpenseProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<ExpenseRecord[]>(() => loadExpenseRecords())

  function update(next: ExpenseRecord[]) {
    setRecords(next)
    saveExpenseRecords(next)
  }

  function addRecord(data: NewExpenseRecord) {
    const record: ExpenseRecord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    update([...records, record])
  }

  // Replaces the filled-in data of a record; its id and creation time stay the same
  function updateRecord(id: string, data: NewExpenseRecord) {
    update(records.map((record) => (record.id === id ? { ...record, ...data } : record)))
  }

  function deleteRecord(id: string) {
    update(records.filter((record) => record.id !== id))
  }

  function deleteRecordsForVehicle(vehicleId: string) {
    update(records.filter((record) => record.vehicleId !== vehicleId))
  }

  return (
    <ExpenseContext.Provider
      value={{ records, addRecord, updateRecord, deleteRecord, deleteRecordsForVehicle }}
    >
      {children}
    </ExpenseContext.Provider>
  )
}