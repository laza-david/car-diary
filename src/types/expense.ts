export type ExpenseCategory =
  | 'insurance'
  | 'road-tax'
  | 'parking'
  | 'washing'
  | 'tolls'
  | 'accessories'
  | 'other'

// A manually entered expense. Fuel and service costs come from their own records.
export type ExpenseRecord = {
  id: string
  vehicleId: string
  // Date in the format YYYY-MM-DD
  date: string
  category: ExpenseCategory
  amount: number
  note: string
  createdAt: string
}

export type NewExpenseRecord = Omit<ExpenseRecord, 'id' | 'createdAt'>