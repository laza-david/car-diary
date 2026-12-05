export type DeadlineKind = 'stk' | 'emissions' | 'insurance' | 'road-tax' | 'other'

export type Deadline = {
  id: string
  vehicleId: string
  title: string
  kind: DeadlineKind
  // Date in the format YYYY-MM-DD
  dueDate: string
  // When set, marking the deadline as done moves it forward by this many months
  repeatMonths: number | null
  note: string
  // True only for one-time deadlines that were marked as done
  completed: boolean
  // Dates (YYYY-MM-DD) on which the user marked this deadline as done
  completedDates: string[]
  createdAt: string
}

// What the user fills in; the app sets the rest
export type NewDeadline = Omit<Deadline, 'id' | 'createdAt' | 'completed' | 'completedDates'>