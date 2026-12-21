import { NavLink, Outlet } from 'react-router-dom'
import { Bell, Car, Fuel, History, LayoutDashboard, Wallet, Wrench } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const navItems = [
  { to: '/', label: 'Přehled', icon: LayoutDashboard },
  { to: '/garage', label: 'Garáž', icon: Car },
  { to: '/fuel', label: 'Tankování', icon: Fuel },
  { to: '/maintenance', label: 'Servis', icon: Wrench },
  { to: '/expenses', label: 'Výdaje', icon: Wallet },
  { to: '/reminders', label: 'Termíny', icon: Bell },
  { to: '/history', label: 'Historie', icon: History },
]

function desktopLinkClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-blue-600 text-white'
      : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
  }`
}

function mobileLinkClass({ isActive }: { isActive: boolean }) {
  return `flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
    isActive ? 'text-blue-600' : 'text-neutral-500'
  }`
}

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 print:bg-white">
      {/* Sidebar for desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-neutral-200 bg-white p-4 md:flex print:hidden dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-8 px-3 pt-2 text-xl font-semibold tracking-tight">Car Diary</div>
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={desktopLinkClass}>
              <Icon size={18} />
              {label}
            </NavLink>
                    ))}
        </nav>
        <div className="mt-auto px-1">
          <ThemeToggle />
        </div>
      </aside>

      {/* Page content */}
            <main className="px-5 pb-28 pt-8 md:ml-60 md:px-10 md:pb-10 print:ml-0! print:p-0!">
        <div className="mb-4 flex justify-end md:hidden print:hidden">
          <ThemeToggle />
        </div>
        <Outlet />
      </main>

      {/* Bottom bar for mobile */}
      <nav className="fixed inset-x-0 bottom-0 flex border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden dark:border-neutral-800 dark:bg-neutral-900">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={mobileLinkClass}>
            <Icon size={22} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}