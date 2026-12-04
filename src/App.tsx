import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import PlaceholderPage from './components/PlaceholderPage'
import GaragePage from './features/garage/GaragePage'
import VehicleProvider from './features/garage/VehicleProvider'

const placeholderPages = [
  { path: '/', title: 'Přehled', description: 'Tady bude přehled vašeho auta.' },
  { path: '/fuel', title: 'Tankování', description: 'Tady bude historie tankování.' },
  { path: '/maintenance', title: 'Servis', description: 'Tady bude servis a opravy.' },
  { path: '/expenses', title: 'Výdaje', description: 'Tady budou výdaje a statistiky.' },
  { path: '/reminders', title: 'Termíny', description: 'Tady budou připomínky a termíny.' },
  { path: '/history', title: 'Historie', description: 'Tady bude časová osa všeho, co se s autem dělo.' },
]

function App() {
  return (
    <VehicleProvider>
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
          </Route>
        </Routes>
      </BrowserRouter>
    </VehicleProvider>
  )
}

export default App