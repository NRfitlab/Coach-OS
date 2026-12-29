import { Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTheme, type ThemePref } from '../lib/theme'

const OPTIONS: { value: ThemePref; label: string; icon: LucideIcon }[] = [
  { value: 'dark', label: 'Sombre', icon: Moon },
  { value: 'light', label: 'Clair', icon: Sun },
]

export default function ThemeToggle() {
  const { pref, setPref } = useTheme()

  return (
    <div role="group" aria-label="Thème" className="grid grid-cols-2 gap-1 rounded-xl border p-1">
      {OPTIONS.map((o) => {
        const active = pref === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => setPref(o.value)}
            className={`flex items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
              active ? 'bg-accent text-accent-fg' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <o.icon className="size-4" />
            {o.label}
          </button>
        )
      })}
    </div>
  )
}