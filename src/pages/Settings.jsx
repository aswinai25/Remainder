import { useMemo } from 'react'
import { Bell, Palette, RefreshCcw, ShieldCheck, Sparkles, Trash2 } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { TaskManager } from '../components/TaskManager.jsx'
import { REMINDER_LEAD_OPTIONS, ROUTINE } from '../data/routine.js'
import { formatLongDateFromKey, formatTimeRange } from '../utils/dateUtils.js'

function SectionCard({ title, description, icon: Icon, children }) {
  return (
    <section className="glass-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">{title}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        </div>
        {Icon ? (
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_16px_30px_rgba(11,61,46,0.2)]">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function Settings() {
  const { state, todayKey, notificationsSupported, requestNotificationPermission, updateSetting, clearTodayData, resetAllCompletionStates } = useAppState()
  const permission = notificationsSupported ? Notification.permission : 'unsupported'
  const routinePreview = useMemo(() => ROUTINE, [])

  async function handleEnableNotifications() {
    const response = await requestNotificationPermission()
    if (response === 'granted') {
      updateSetting('notificationsEnabled', true)
    }
  }

  function handleChangeTheme(event) {
    updateSetting('theme', event.target.value)
  }

  function handleLeadTimeChange(event) {
    updateSetting('reminderLeadMinutes', Number(event.target.value))
  }

  function handleToggleNotifications(event) {
    updateSetting('notificationsEnabled', event.target.checked)
  }

  function handleTimezoneChange(event) {
    updateSetting('timezone', event.target.value)
  }

  function handleNameChange(event) {
    updateSetting('profileName', event.target.value)
  }

  function confirmAndClearToday() {
    if (window.confirm('Clear today\'s saved completion states?')) {
      clearTodayData()
    }
  }

  function confirmAndResetAll() {
    if (window.confirm('Reset completion states for every retained day?')) {
      resetAllCompletionStates()
    }
  }

  return (
    <div className="space-y-6 fade-in-up">
      <section className="elevated-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Settings</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--text)] sm:text-4xl">Tune your routine companion</h1>
        <p className="mt-3 text-sm leading-7 text-muted sm:text-base">Personalize reminders, appearance, and local data behavior while keeping your task library and history stored on this device.</p>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Notifications" description="Browser reminders are delivered locally when the app or installed PWA can run. Background push notifications can be added later with a server-backed service." icon={Bell}>
          <div className="space-y-4">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[color:var(--text)]">Enable notifications</p>
                  <p className="mt-1 text-sm text-muted">Permission: {permission}</p>
                </div>
                <label className="inline-flex items-center gap-2">
                  <span className="text-sm text-muted">Off</span>
                  <input type="checkbox" checked={state.settings.notificationsEnabled} onChange={handleToggleNotifications} className="h-5 w-5 rounded border-[color:var(--border)] text-[color:var(--primary)]" />
                  <span className="text-sm text-muted">On</span>
                </label>
              </div>

              <button type="button" className="focus-ring mt-4 inline-flex items-center gap-2 rounded-2xl bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[color:var(--primary-strong)]" onClick={handleEnableNotifications}>
                <Bell className="h-4 w-4" />
                Allow notifications
              </button>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-[color:var(--text)]">Reminder timing</span>
              <select value={state.settings.reminderLeadMinutes} onChange={handleLeadTimeChange} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]">
                {REMINDER_LEAD_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option === 0 ? 'At start time' : `${option} minutes before`}</option>
                ))}
              </select>
            </label>

            <div className="rounded-3xl border border-[color:var(--border)] bg-[rgba(11,61,46,0.05)] p-4 text-sm leading-6 text-muted">
              Local browser reminders are handled by the app and the service worker when the browser allows it. Install the app on Android for the best reminder experience.
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Appearance" description="Choose how the interface should look on this device." icon={Palette}>
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[color:var(--text)]">Theme mode</span>
              <select value={state.settings.theme} onChange={handleChangeTheme} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]">
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-[color:var(--text)]">Dashboard name</span>
              <input type="text" value={state.settings.profileName} onChange={handleNameChange} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]" />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-[color:var(--text)]">Timezone</span>
              <input type="text" value={state.settings.timezone} onChange={handleTimezoneChange} className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]" />
            </label>
          </div>
        </SectionCard>

        <TaskManager />

        <SectionCard title="Default routine" description="This is the built-in template used to restore the app after edits. Your active reminders can be managed in the section above." icon={Sparkles}>
          <div className="max-h-[32rem] space-y-3 overflow-auto pr-1">
            {routinePreview.map((item) => (
              <div key={item.id} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[color:var(--text)]">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">{item.purpose}</p>
                  </div>
                  <span className="text-lg">{item.icon}</span>
                </div>
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-muted">{formatTimeRange(item.startTime, item.endTime)} • {item.categoryLabel}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Data" description="Manage local records and restore the default routine whenever you want." icon={ShieldCheck}>
          <div className="space-y-4">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4 text-sm leading-6 text-muted">
              {state.meta.storageMode === 'memory'
                ? 'Storage fallback is active right now, so data will be lost when this browser session ends.'
                : 'Local storage is active. Today and the previous two days are retained automatically.'}
            </div>

            <button type="button" className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm font-semibold text-[color:var(--text)] transition hover:bg-[color:var(--surface-muted)]" onClick={confirmAndClearToday}>
              <Trash2 className="h-4 w-4" />
              Clear today\'s data
            </button>

            <button type="button" className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[color:var(--primary-strong)]" onClick={confirmAndResetAll}>
              <RefreshCcw className="h-4 w-4" />
              Reset all task completion states
            </button>

            <div className="rounded-3xl border border-[color:var(--border)] bg-[rgba(11,61,46,0.05)] p-4 text-sm leading-6 text-muted">
              Today's records stay available until tomorrow plus the previous two days, after which they are automatically removed.
            </div>
          </div>
        </SectionCard>
      </div>

      <section className="glass-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Today</p>
        <p className="mt-2 text-lg font-semibold text-[color:var(--text)]">{formatLongDateFromKey(todayKey)}</p>
        <p className="mt-2 text-sm text-muted">{state.settings.timezone}</p>
      </section>
    </div>
  )
}