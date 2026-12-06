import { useState, type ReactNode } from 'react'
import { loadFuelRecords, saveFuelRecords } from '../../data/fuelStorage'
import type { FuelRecord, NewFuelRecord } from '../../types/fuel'
import { FuelContext } from './fuelContext'

export default function FuelProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FuelRecord[]>(() => loadFuelRecords())

  function update(next: FuelRecord[]) {
    setRecords(next)
    saveFuelRecords(next)
  }

  function addRecord(data: NewFuelRecord) {
    const record: FuelRecord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    update([...records, record])
  }

  // Replaces the filled-in data of a record; its id and creation time stay the same
  function updateRecord(id: string, data: NewFuelRecord) {
    update(records.map((record) => (record.id === id ? { ...record, ...data } : record)))
  }

  function deleteRecord(id: string) {
    update(records.filter((record) => record.id !== id))
  }

  function deleteRecordsForVehicle(vehicleId: string) {
    update(records.filter((record) => record.vehicleId !== vehicleId))
  }

  return (
    <FuelContext.Provider
      value={{ records, addRecord, updateRecord, deleteRecord, deleteRecordsForVehicle }}
    >
      {children}
    </FuelContext.Provider>
  )
}