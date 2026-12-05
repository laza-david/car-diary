import type { PartInterval } from '../types/partInterval'

const PART_INTERVALS_KEY = 'car-diary:part-intervals'

export function loadPartIntervals(): PartInterval[] {
  try {
    const raw = localStorage.getItem(PART_INTERVALS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as PartInterval[]) : []
  } catch {
    return []
  }
}

export function savePartIntervals(intervals: PartInterval[]): void {
  localStorage.setItem(PART_INTERVALS_KEY, JSON.stringify(intervals))
}