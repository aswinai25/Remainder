import { CalendarDays, ChartColumnBig, Home, Settings2, Sparkles, BellRing } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAppState } from '../context/useAppState.js'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/schedule', label: 'Schedule', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: ChartColumnBig },
  { to: '/settings', label: 'Settings', icon: Settings2 },
]

function NavButton({ to, label, icon: Icon, compact = false }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        [
          'focus-ring flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200',
          isActive ? 'bg-[color:var(--primary)] text-white shadow-[0_16px_32px_rgba(11,61,46,0.22)]' : 'text-[color:var(--text)] hover:bg-[color:var(--surface-muted)]',
          compact ? 'justify-center px-3 py-2' : '',
        ].join(' ')
      }
    >
      <Icon className="h-4 w-4" />
      <span className={compact ? 'text-[11px]' : ''}>{label}</span>
    </NavLink>
  )
}

export function AppShell({ children }) {
  const { state } = useAppState()

  return (
    <div className="relative min-h-screen overflow-hidden bg-[color:var(--bg)] text-[color:var(--text)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-[rgba(198,167,94,0.15)] blur-3xl" />
        <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-[rgba(11,61,46,0.14)] blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-80 shrink-0 border-r border-[color:var(--border)] bg-[color:var(--surface)]/80 px-6 py-8 backdrop-blur-xl lg:flex lg:flex-col">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_18px_36px_rgba(11,61,46,0.25)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">Better Day</p>
              <p className="text-sm text-muted">Routine companion</p>
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-[color:var(--border)] bg-[linear-gradient(180deg,rgba(11,61,46,0.95),rgba(20,83,45,0.92))] p-5 text-white shadow-[0_24px_60px_rgba(11,61,46,0.25)]">
            <div className="flex items-center gap-2 text-sm font-medium text-white/80">
              <BellRing className="h-4 w-4" />
              Local reminders
            </div>
            <p className="mt-3 text-lg font-semibold">Today is already mapped out.</p>
            <p className="mt-2 text-sm leading-6 text-white/75">Your routine, reminders, and completion history stay on this device.</p>
          </div>

          <nav className="mt-8 space-y-2">
            {NAV_ITEMS.map((item) => (
              <NavButton key={item.to} {...item} />
            ))}
          </nav>

          <div className="mt-auto rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-5 shadow-[0_18px_40px_rgba(11,61,46,0.08)]">
            <p className="text-sm font-medium text-muted">Reminder settings</p>
            <div className="mt-3 space-y-2 text-sm text-[color:var(--text)]">
              <div className="flex items-center justify-between gap-3">
                <span>Notifications</span>
                <span className={state.settings.notificationsEnabled ? 'text-[color:var(--success)]' : 'text-[color:var(--warning)]'}>{state.settings.notificationsEnabled ? 'On' : 'Off'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Lead time</span>
                <span>{state.settings.reminderLeadMinutes === 0 ? 'At start time' : `${state.settings.reminderLeadMinutes} min before`}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Theme</span>
                <span className="capitalize">{state.settings.theme}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <main className="mx-auto w-full max-w-7xl px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-6 sm:px-6 lg:px-8 lg:pb-10">
            {children}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[color:var(--border)] bg-[color:var(--surface)]/95 backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-4 gap-2 px-2 py-2 pb-[calc(0.65rem+env(safe-area-inset-bottom))]">
          {NAV_ITEMS.map((item) => (
            <NavButton key={item.to} {...item} compact />
          ))}
        </div>
      </nav>
    </div>
  )
}