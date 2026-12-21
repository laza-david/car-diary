import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import {
  getThemePreference,
  setThemePreference,
  subscribeThemePreference,
  type ThemePreference,
} from '../lib/theme'

const options: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'system', label: 'Podle zařízení', icon: Monitor },
  { value: 'light', label: 'Světlý režim', icon: Sun },
  { value: 'dark', label: 'Tmavý režim', icon: Moon },
]

export default function ThemeToggle() {
  const preference = useSyncExternalStore(subscribeThemePreference, getThemePreference)

  return (
    <div
      role="group"
      aria-label="Vzhled aplikace"
      className="inline-flex rounded-xl bg-neutral-200 p-1 dark:bg-neutral-800"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={preference === value}
          onClick={() => setThemePreference(value)}
          className={`rounded-lg p-2 ${
            preference === value
              ? 'bg-white text-blue-600 shadow-sm dark:bg-neutral-950'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  )
}