import { useState, type ReactNode } from 'react'
import { loadPartIntervals, savePartIntervals } from '../../data/partIntervalStorage'
import type { PartInterval } from '../../types/partInterval'
import { PartIntervalContext } from './partIntervalContext'

export default function PartIntervalProvider({ children }: { children: ReactNode }) {
  const [intervals, setIntervals] = useState<PartInterval[]>(() => loadPartIntervals())

  function update(next: PartInterval[]) {
    setIntervals(next)
    savePartIntervals(next)
  }

  function setPartInterval(
    vehicleId: string,
    partId: string,
    intervalKm: number | null,
    intervalMonths: number | null,
  ) {
    const others = intervals.filter(
      (item) => !(item.vehicleId === vehicleId && item.partId === partId),
    )
    const removeInterval = intervalKm === null && intervalMonths === null
    update(removeInterval ? others : [...others, { vehicleId, partId, intervalKm, intervalMonths }])
  }

  function deleteIntervalsForVehicle(vehicleId: string) {
    update(intervals.filter((item) => item.vehicleId !== vehicleId))
  }
  
  function deleteIntervalsForPart(partId: string) {
    update(intervals.filter((item) => item.partId !== partId))
  }
  return (
    <PartIntervalContext.Provider
     value={{ intervals, setPartInterval, deleteIntervalsForVehicle, deleteIntervalsForPart }}
    >
      {children}
    </PartIntervalContext.Provider>
  )
}