import { useState } from 'react'
import { BellRing, Sparkles, ShieldCheck, Clock3 } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { formatClock, formatDateHeading } from '../utils/dateUtils.js'

export function OnboardingScreen() {
  const { finishSetup, state } = useAppState()
  const [profileName, setProfileName] = useState(state.settings.profileName)
  const [timezone, setTimezone] = useState(state.settings.timezone)
  const [enableNotifications, setEnableNotifications] = useState(true)
  const [busy, setBusy] = useState(false)

  async function handleStart() {
    setBusy(true)
    try {
      await finishSetup({ profileName, timezone, enableNotifications })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 text-[color:var(--text)] sm:px-6 lg:px-8">
      <div className="relative w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[color:var(--border)] bg-[color:var(--surface)] shadow-[0_30px_100px_rgba(11,61,46,0.16)] backdrop-blur-xl">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(11,61,46,0.95),rgba(20,83,45,0.86)_45%,rgba(198,167,94,0.55)_100%)]" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute left-0 top-24 h-80 w-80 rounded-full bg-[rgba(198,167,94,0.18)] blur-3xl" />

        <div className="relative grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 text-white sm:p-8 lg:p-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90">
              <Sparkles className="h-4 w-4" />
              Build Your Better Day
            </div>

            <h1 className="mt-6 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Small actions every day create a stronger future.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
              Your routine is generated automatically, sorted chronologically, and saved locally so you can keep moving even when you are offline.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <Clock3 className="h-5 w-5 text-[color:var(--accent)]" />
                <p className="mt-4 text-sm text-white/70">Current time</p>
                <p className="mt-2 text-lg font-semibold">{formatClock()}</p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <ShieldCheck className="h-5 w-5 text-[color:var(--accent)]" />
                <p className="mt-4 text-sm text-white/70">Local storage</p>
                <p className="mt-2 text-lg font-semibold">Offline ready</p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <BellRing className="h-5 w-5 text-[color:var(--accent)]" />
                <p className="mt-4 text-sm text-white/70">Reminders</p>
                <p className="mt-2 text-lg font-semibold">At the right time</p>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 bg-[rgba(255,255,255,0.92)] p-6 text-[color:var(--text)] backdrop-blur-xl sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">First-time setup</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Your daily routine is ready.</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Default timezone:
              <span className="ml-2 font-medium text-[color:var(--text)]">{state.settings.timezone}</span>
            </p>

            <div className="mt-8 space-y-5">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-[color:var(--text)]">What name should the dashboard use?</span>
                <input type="text" value={profileName} onChange={(event) => setProfileName(event.target.value)} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--text)] shadow-sm transition placeholder:text-muted" placeholder="Aswin" />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-[color:var(--text)]">What time zone are you using?</span>
                <input type="text" value={timezone} onChange={(event) => setTimezone(event.target.value)} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--text)] shadow-sm transition placeholder:text-muted" placeholder="America/Los_Angeles" />
              </label>

              <label className="flex items-start gap-3 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
                <input type="checkbox" checked={enableNotifications} onChange={(event) => setEnableNotifications(event.target.checked)} className="mt-1 h-5 w-5 rounded border-[color:var(--border)] text-[color:var(--primary)]" />
                <span>
                  <span className="block text-sm font-semibold text-[color:var(--text)]">Enable daily reminders</span>
                  <span className="block text-sm leading-6 text-muted">We will ask for notification permission after you start the routine.</span>
                </span>
              </label>
            </div>

            <button type="button" className="focus-ring mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-[color:var(--primary)] px-5 py-4 text-base font-semibold text-white shadow-[0_18px_36px_rgba(11,61,46,0.24)] transition hover:bg-[color:var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-70" onClick={handleStart} disabled={busy}>
              {busy ? 'Starting your day...' : 'Start My Routine'}
            </button>

            <p className="mt-4 text-center text-sm leading-6 text-muted">
              The app uses your browser’s local clock and preserves today plus the previous two days of task records.
            </p>

            <div className="mt-8 rounded-3xl border border-[color:var(--border)] bg-[rgba(11,61,46,0.05)] p-4">
              <p className="text-sm font-semibold text-[color:var(--text)]">Today</p>
              <p className="mt-1 text-sm text-muted">{formatDateHeading()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}