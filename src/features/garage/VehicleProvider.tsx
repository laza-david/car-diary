import { useState, type ReactNode } from 'react'
import {
  loadActiveVehicleId,
  loadVehicles,
  saveActiveVehicleId,
  saveVehicles,
} from '../../data/vehicleStorage'
import type { NewVehicle, Vehicle } from '../../types/vehicle'
import { VehicleContext } from './vehicleContext'

export default function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadVehicles())
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(() =>
    loadActiveVehicleId(),
  )

  // If the saved active vehicle no longer exists, fall back to the first one
  const activeVehicle =
    vehicles.find((vehicle) => vehicle.id === activeVehicleId) ?? vehicles[0] ?? null

  function selectVehicle(id: string) {
    setActiveVehicleId(id)
    saveActiveVehicleId(id)
  }

  function addVehicle(data: NewVehicle) {
    const vehicle: Vehicle = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const next = [...vehicles, vehicle]
    setVehicles(next)
    saveVehicles(next)
    selectVehicle(vehicle.id)
  }

  // Replaces the filled-in data of a vehicle; its id and creation time stay the same
  function updateVehicle(id: string, data: NewVehicle) {
    const next = vehicles.map((vehicle) => (vehicle.id === id ? { ...vehicle, ...data } : vehicle))
    setVehicles(next)
    saveVehicles(next)
  }

  function deleteVehicle(id: string) {
    const next = vehicles.filter((vehicle) => vehicle.id !== id)
    setVehicles(next)
    saveVehicles(next)
    if (activeVehicle?.id === id) {
      const fallbackId = next[0]?.id ?? null
      setActiveVehicleId(fallbackId)
      saveActiveVehicleId(fallbackId)
    }
  }

  return (
    <VehicleContext.Provider
      value={{ vehicles, activeVehicle, addVehicle, updateVehicle, selectVehicle, deleteVehicle }}
    >
      {children}
    </VehicleContext.Provider>
  )
}