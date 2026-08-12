import { BarChart3, Flame, MoonStar, Target, Trophy } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { formatLongDateFromKey } from '../utils/dateUtils.js'
import { computeStreak, decorateTasks, getCategoryProgress, getDailyProgress } from '../utils/taskUtils.js'

export function Progress() {
  const { state, now, todayKey } = useAppState()
  const record = state.records[todayKey]
  const tasks = record ? decorateTasks(record, now) : []
  const dailyProgress = getDailyProgress(tasks)
  const streak = computeStreak(state.records, todayKey)
  const categoryProgress = getCategoryProgress(tasks)

  return (
    <div className="space-y-6 fade-in-up">
      <section className="elevated-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Progress</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--text)] sm:text-4xl">Today\'s completion dashboard</h1>
        <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{formatLongDateFromKey(todayKey)}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Completed tasks" value={dailyProgress.completed} helper={`${dailyProgress.percent}% of today`} icon={Target} tone="success" />
          <StatCard label="Missed tasks" value={dailyProgress.missed} helper="Past due today" icon={MoonStar} tone="accent" />
          <StatCard label="Total tasks" value={dailyProgress.total} helper="Routine items today" icon={BarChart3} />
          <StatCard label="Completion streak" value={streak} helper="Consecutive fully completed days in retained history" icon={Trophy} />
        </div>
      </section>

      <section className="glass-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Completion</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">Today's progress</h2>
          </div>
          <div className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-2 text-sm font-medium text-[color:var(--text)]">{dailyProgress.completed} / {dailyProgress.total} completed</div>
        </div>

        <div className="mt-6">
          <ProgressBar label="Overall completion" percent={dailyProgress.percent} tone="primary" sublabel="Progress updates automatically as tasks are marked complete." />
        </div>
      </section>

      <section className="glass-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Category progress</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">How today is balanced across your routine</h2>
          </div>
          <Flame className="h-6 w-6 text-[color:var(--accent)]" />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {categoryProgress.map((entry) => (
            <div key={entry.category} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
              <div className="flex items-center justify-between gap-3 text-sm font-medium text-[color:var(--text)]">
                <span className="inline-flex items-center gap-2"><span>{entry.icon}</span><span>{entry.label}</span></span>
                <span>{entry.percent}%</span>
              </div>
              <div className="mt-3">
                <ProgressBar label={entry.label} percent={entry.percent} tone="accent" sublabel={`${entry.completed} / ${entry.total} completed`} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}