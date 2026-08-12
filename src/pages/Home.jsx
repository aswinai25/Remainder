import { ArrowRight, CheckCircle2, CircleAlert, Flame, Target } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { TaskCard } from '../components/TaskCard.jsx'
import { addDays, formatDateHeading, formatClock, formatLongDateFromKey, formatShortDate, getGreeting } from '../utils/dateUtils.js'
import { decorateTasks, getCategoryProgress, getCurrentTasks, getDailyProgress, getNextUpcomingTask } from '../utils/taskUtils.js'

export function Home() {
  const { state, now, todayKey, completeTask } = useAppState()
  const record = state.records[todayKey]
  const tasks = record ? decorateTasks(record, now) : []
  const currentTasks = getCurrentTasks(tasks)
  const nextTask = getNextUpcomingTask(tasks)
  const dailyProgress = getDailyProgress(tasks)
  const categoryProgress = getCategoryProgress(tasks)
  const name = state.settings.profileName || 'Aswin'
  const currentHour = now.getHours()
  const greeting = getGreeting(now)
  const isMorning = currentHour < 12
  const isAfternoon = currentHour >= 12 && currentHour < 18

  const featuredTasks = currentTasks.length > 0 ? currentTasks : nextTask ? [nextTask] : []
  const featuredLabel = currentTasks.length > 0 ? 'CURRENT ACTIVITY' : nextTask ? 'NEXT ACTIVITY' : 'ALL DONE'
  const focusTask = featuredTasks[0] ?? null
  const remainingUpcoming = tasks.filter((task) => task.status === 'upcoming').slice(0, 3)
  const recentDays = [addDays(todayKey, -2), addDays(todayKey, -1), todayKey]

  return (
    <div className="space-y-6 lg:space-y-8 fade-in-up">
      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="elevated-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">{greeting}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--text)] sm:text-4xl">Good {isMorning ? 'Morning' : isAfternoon ? 'Afternoon' : 'Evening'}, {name} 👋</h1>
              <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{formatDateHeading(now)}</p>
            </div>

            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-3 text-right">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Current Time</p>
              <p className="mt-2 text-xl font-semibold text-[color:var(--text)] sm:text-2xl">{formatClock(now)}</p>
              <p className="mt-1 text-sm text-muted">{formatShortDate(now)}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Today's progress" value={`${dailyProgress.completed} / ${dailyProgress.total}`} helper={`${dailyProgress.percent}% complete`} icon={CheckCircle2} tone="success" />
            <StatCard label="Missed" value={dailyProgress.missed} helper="Tasks past their window" icon={CircleAlert} tone="accent" />
            <StatCard label="Retained history" value={recentDays.length} helper="Today plus the previous two days" icon={Target} />
          </div>

          <div className="mt-6 rounded-[1.8rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
            <ProgressBar label="Today's progress" percent={dailyProgress.percent} tone="primary" sublabel={`${dailyProgress.completed} / ${dailyProgress.total} tasks completed`} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card rounded-[2rem] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Focus</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">{featuredLabel}</h2>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_16px_30px_rgba(11,61,46,0.2)]">
                <Flame className="h-5 w-5" />
              </div>
            </div>

            {focusTask ? (
              <div className="mt-5 space-y-4">
                {currentTasks.length > 1 ? (
                  <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
                    <p className="text-sm font-semibold text-[color:var(--text)]">Multiple activities are active right now.</p>
                    <p className="mt-1 text-sm text-muted">Overlapping reminder events remain separate and are shown in order.</p>
                  </div>
                ) : null}

                <TaskCard task={focusTask} status={focusTask.status} onComplete={(taskId) => completeTask(todayKey, taskId)} allowComplete now={now} />

                {currentTasks.length > 1 ? (
                  <div className="space-y-3">
                    {currentTasks.slice(1).map((task) => (
                      <TaskCard key={task.id} task={task} status={task.status} onComplete={(taskId) => completeTask(todayKey, taskId)} allowComplete compact now={now} />
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="mt-5 rounded-3xl border border-[color:var(--border)] bg-[rgba(20,83,45,0.06)] p-5">
                <p className="text-lg font-semibold text-[color:var(--text)]">No active task right now.</p>
                <p className="mt-2 text-sm leading-6 text-muted">You are between activities or today is already complete.</p>
              </div>
            )}
          </div>

          <div className="glass-card rounded-[2rem] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Upcoming activities</p>
            <div className="mt-4 space-y-3">
              {remainingUpcoming.length > 0 ? remainingUpcoming.map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[color:var(--text)]">{task.title}</p>
                    <p className="mt-1 text-xs text-muted">{task.startTime}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted" />
                </div>
              )) : (
                <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-5 text-sm text-muted">No remaining activities for today.</div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
        <div className="glass-card rounded-[2rem] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Daily pulse</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
              <p className="text-sm text-muted">Next retained checkpoint</p>
              <p className="mt-2 text-lg font-semibold text-[color:var(--text)]">{formatLongDateFromKey(todayKey)}</p>
            </div>
            <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
              <p className="text-sm text-muted">Status summary</p>
              <p className="mt-2 text-sm leading-6 text-[color:var(--text)]">{dailyProgress.completed} completed, {dailyProgress.missed} missed, {dailyProgress.upcoming} upcoming.</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-[2rem] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Category progress</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">Today's focus by category</h2>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categoryProgress.slice(0, 6).map((entry) => (
              <div key={entry.category} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4">
                <div className="flex items-center justify-between gap-3 text-sm font-medium text-[color:var(--text)]">
                  <span className="inline-flex items-center gap-2"><span>{entry.icon}</span><span>{entry.label}</span></span>
                  <span>{entry.percent}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/60">
                  <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--primary-strong))] transition-all duration-500" style={{ width: `${entry.percent}%` }} />
                </div>
                <p className="mt-3 text-xs text-muted">{entry.completed} of {entry.total} completed today</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}