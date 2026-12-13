import { createContext, useContext } from 'react'
import type { PartInterval } from '../../types/partInterval'

export type PartIntervalContextValue = {
  intervals: PartInterval[]
  // Saves the interval of one part for one vehicle; when both values are null, the interval is removed
  setPartInterval: (
    vehicleId: string,
    partId: string,
    intervalKm: number | null,
    intervalMonths: number | null,
  ) => void
  deleteIntervalsForVehicle: (vehicleId: string) => void
  deleteIntervalsForPart: (partId: string) => void
}

export const PartIntervalContext = createContext<PartIntervalContextValue | null>(null)

export function usePartIntervals(): PartIntervalContextValue {
  const value = useContext(PartIntervalContext)
  if (!value) {
    throw new Error('usePartIntervals must be used inside PartIntervalProvider')
  }
  return value
}