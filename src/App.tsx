import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import PlaceholderPage from './components/PlaceholderPage'
import ExpenseProvider from './features/expenses/ExpenseProvider'
import ExpensesPage from './features/expenses/ExpensesPage'
import FuelPage from './features/fuel/FuelPage'
import FuelProvider from './features/fuel/FuelProvider'
import GaragePage from './features/garage/GaragePage'
import VehicleProvider from './features/garage/VehicleProvider'
import MaintenancePage from './features/maintenance/MaintenancePage'
import MaintenanceProvider from './features/maintenance/MaintenanceProvider'
import PartIntervalProvider from './features/maintenance/PartIntervalProvider'
import PartsStatusPage from './features/maintenance/PartsStatusPage'
import DeadlineProvider from './features/reminders/DeadlineProvider'
import RemindersPage from './features/reminders/RemindersPage'

const placeholderPages = [
  { path: '/', title: 'Přehled', description: 'Tady bude přehled vašeho auta.' },
  { path: '/history', title: 'Historie', description: 'Tady bude časová osa všeho, co se s autem dělo.' },
]

function App() {
  return (
    <VehicleProvider>
      <FuelProvider>
        <MaintenanceProvider>
          <PartIntervalProvider>
            <ExpenseProvider>
              <DeadlineProvider>
                <BrowserRouter>
                  <Routes>
                    <Route element={<AppLayout />}>
                      {placeholderPages.map((page) => (
                        <Route
                          key={page.path}
                          path={page.path}
                          element={
                            <PlaceholderPage title={page.title} description={page.description} />
                          }
                        />
                      ))}
                      <Route path="/garage" element={<GaragePage />} />
                      <Route path="/fuel" element={<FuelPage />} />
                      <Route path="/maintenance" element={<MaintenancePage />} />
                      <Route path="/maintenance/parts" element={<PartsStatusPage />} />
                      <Route path="/expenses" element={<ExpensesPage />} />
                      <Route path="/reminders" element={<RemindersPage />} />
                    </Route>
                  </Routes>
                </BrowserRouter>
              </DeadlineProvider>
            </ExpenseProvider>
          </PartIntervalProvider>
        </MaintenanceProvider>
      </FuelProvider>
    </VehicleProvider>
  )
}

export default App