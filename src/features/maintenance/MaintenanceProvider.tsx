import { useState, type ReactNode } from 'react'
import {
  loadCustomParts,
  loadMaintenanceRecords,
  saveCustomParts,
  saveMaintenanceRecords,
} from '../../data/maintenanceStorage'
import { defaultServiceParts } from '../../lib/serviceParts'
import type { MaintenanceRecord, NewMaintenanceRecord, ServicePart } from '../../types/maintenance'
import { MaintenanceContext } from './maintenanceContext'

export default function MaintenanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<MaintenanceRecord[]>(() => loadMaintenanceRecords())
  const [customParts, setCustomParts] = useState<ServicePart[]>(() => loadCustomParts())

  const parts = [...defaultServiceParts, ...customParts]

  function update(next: MaintenanceRecord[]) {
    setRecords(next)
    saveMaintenanceRecords(next)
  }

  function addRecord(data: NewMaintenanceRecord) {
    const record: MaintenanceRecord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    update([...records, record])
  }

  // Replaces the filled-in data of a record; its id and creation time stay the same
  function updateRecord(id: string, data: NewMaintenanceRecord) {
    update(records.map((record) => (record.id === id ? { ...record, ...data } : record)))
  }

  function deleteRecord(id: string) {
    update(records.filter((record) => record.id !== id))
  }

  function deleteRecordsForVehicle(vehicleId: string) {
    update(records.filter((record) => record.vehicleId !== vehicleId))
  }

  function addCustomPart(name: string): ServicePart | null {
    const trimmed = name.trim()
    if (trimmed === '') return null

    const existing = parts.find((part) => part.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) return existing

    const part: ServicePart = {
      id: `custom-${crypto.randomUUID()}`,
      name: trimmed,
      isCustom: true,
    }
    const next = [...customParts, part]
    setCustomParts(next)
    saveCustomParts(next)
    return part
  }

  // Deletes a custom part and removes it from every service record that uses it
  function deleteCustomPart(id: string) {
    const nextParts = customParts.filter((part) => part.id !== id)
    setCustomParts(nextParts)
    saveCustomParts(nextParts)
    update(
      records.map((record) => ({
        ...record,
        partIds: record.partIds.filter((partId) => partId !== id),
      })),
    )
  }

  return (
    <MaintenanceContext.Provider
      value={{
        records,
        parts,
        addRecord,
        updateRecord,
        deleteRecord,
        deleteRecordsForVehicle,
        addCustomPart,
        deleteCustomPart,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  )
}