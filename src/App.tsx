import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import PlaceholderPage from './components/PlaceholderPage'
import DashboardPage from './features/dashboard/DashboardPage'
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
                      <Route path="/" element={<DashboardPage />} />
                      <Route path="/garage" element={<GaragePage />} />
                      <Route path="/fuel" element={<FuelPage />} />
                      <Route path="/maintenance" element={<MaintenancePage />} />
                      <Route path="/maintenance/parts" element={<PartsStatusPage />} />
                      <Route path="/expenses" element={<ExpensesPage />} />
                      <Route path="/reminders" element={<RemindersPage />} />
                      <Route
                        path="/history"
                        element={
                          <PlaceholderPage
                            title="Historie"
                            description="Tady bude časová osa všeho, co se s autem dělo."
                          />
                        }
                      />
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