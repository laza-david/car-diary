import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/maintenance', label: 'Historie' },
  { to: '/maintenance/parts', label: 'Stav dílů' },
]

export default function MaintenanceTabs() {
  return (
    <div className="mt-4 inline-flex rounded-xl bg-neutral-200 p-1 dark:bg-neutral-800">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) =>
            `rounded-lg px-4 py-1.5 text-sm font-medium ${
              isActive
                ? 'bg-white shadow-sm dark:bg-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  )
}