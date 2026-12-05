import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import PlaceholderPage from './components/PlaceholderPage'
import FuelPage from './features/fuel/FuelPage'
import FuelProvider from './features/fuel/FuelProvider'
import GaragePage from './features/garage/GaragePage'
import VehicleProvider from './features/garage/VehicleProvider'
import MaintenancePage from './features/maintenance/MaintenancePage'
import MaintenanceProvider from './features/maintenance/MaintenanceProvider'

const placeholderPages = [
  { path: '/', title: 'Přehled', description: 'Tady bude přehled vašeho auta.' },
  { path: '/expenses', title: 'Výdaje', description: 'Tady budou výdaje a statistiky.' },
  { path: '/reminders', title: 'Termíny', description: 'Tady budou připomínky a termíny.' },
  { path: '/history', title: 'Historie', description: 'Tady bude časová osa všeho, co se s autem dělo.' },
]

function App() {
  return (
    <VehicleProvider>
      <FuelProvider>
        <MaintenanceProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                {placeholderPages.map((page) => (
                  <Route
                    key={page.path}
                    path={page.path}
                    element={<PlaceholderPage title={page.title} description={page.description} />}
                  />
                ))}
                <Route path="/garage" element={<GaragePage />} />
                <Route path="/fuel" element={<FuelPage />} />
                <Route path="/maintenance" element={<MaintenancePage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </MaintenanceProvider>
      </FuelProvider>
    </VehicleProvider>
  )
}

export default App