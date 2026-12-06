import { createContext, useContext } from 'react'
import type { Deadline, NewDeadline } from '../../types/deadline'

export type DeadlineContextValue = {
  deadlines: Deadline[]
  addDeadline: (data: NewDeadline) => void
  updateDeadline: (id: string, data: NewDeadline) => void
  // Marks the deadline as done on the given date
  markDone: (id: string, doneDate: string) => void
  deleteDeadline: (id: string) => void
  deleteDeadlinesForVehicle: (vehicleId: string) => void
}

export const DeadlineContext = createContext<DeadlineContextValue | null>(null)

export function useDeadlines(): DeadlineContextValue {
  const value = useContext(DeadlineContext)
  if (!value) {
    throw new Error('useDeadlines must be used inside DeadlineProvider')
  }
  return value
}