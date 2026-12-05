import { useState, type ReactNode } from 'react'
import { loadDeadlines, saveDeadlines } from '../../data/deadlineStorage'
import { completeDeadline } from '../../lib/deadlines'
import type { Deadline, NewDeadline } from '../../types/deadline'
import { DeadlineContext } from './deadlineContext'

export default function DeadlineProvider({ children }: { children: ReactNode }) {
  const [deadlines, setDeadlines] = useState<Deadline[]>(() => loadDeadlines())

  function update(next: Deadline[]) {
    setDeadlines(next)
    saveDeadlines(next)
  }

  function addDeadline(data: NewDeadline) {
    const deadline: Deadline = {
      ...data,
      id: crypto.randomUUID(),
      completed: false,
      completedDates: [],
      createdAt: new Date().toISOString(),
    }
    update([...deadlines, deadline])
  }

  function markDone(id: string, doneDate: string) {
    update(deadlines.map((item) => (item.id === id ? completeDeadline(item, doneDate) : item)))
  }

  function deleteDeadline(id: string) {
    update(deadlines.filter((item) => item.id !== id))
  }

  function deleteDeadlinesForVehicle(vehicleId: string) {
    update(deadlines.filter((item) => item.vehicleId !== vehicleId))
  }

  return (
    <DeadlineContext.Provider
      value={{ deadlines, addDeadline, markDone, deleteDeadline, deleteDeadlinesForVehicle }}
    >
      {children}
    </DeadlineContext.Provider>
  )
}