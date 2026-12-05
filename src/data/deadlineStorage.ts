import type { Deadline } from '../types/deadline'

const DEADLINES_KEY = 'car-diary:deadlines'

export function loadDeadlines(): Deadline[] {
  try {
    const raw = localStorage.getItem(DEADLINES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Deadline[]) : []
  } catch {
    return []
  }
}

export function saveDeadlines(deadlines: Deadline[]): void {
  localStorage.setItem(DEADLINES_KEY, JSON.stringify(deadlines))
}