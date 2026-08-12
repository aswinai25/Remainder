import { useMemo, useState } from 'react'
import { CalendarRange, Clock3 } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { TaskCard } from '../components/TaskCard.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { formatLongDateFromKey } from '../utils/dateUtils.js'
import { decorateTasks, getDailyProgress } from '../utils/taskUtils.js'

export function Schedule() {
  const { state, now, todayKey, completeTask, ensureRecord } = useAppState()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const record = state.records[selectedDate] ?? null
  const hasStoredHistory = Boolean(record)
  const previewRecord = useMemo(() => record ?? ensureRecord(selectedDate), [ensureRecord, record, selectedDate])
  const decoratedTasks = decorateTasks(previewRecord, now)
  const progress = getDailyProgress(decoratedTasks)
  const isToday = selectedDate === todayKey

  function handleDateChange(event) {
    setSelectedDate(event.target.value)
  }

  function handleComplete(taskId) {
    if (isToday) {
      completeTask(selectedDate, taskId)
    }
  }

  return (
    <div className="space-y-6 fade-in-up">
      <section className="elevated-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Schedule</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--text)] sm:text-4xl">{selectedDate === todayKey ? 'Today\'s schedule' : 'Selected day schedule'}</h1>
            <p className="mt-3 text-sm leading-7 text-muted sm:text-base">{formatLongDateFromKey(selectedDate)}</p>
          </div>

          <label className="flex items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-3">
            <CalendarRange className="h-4 w-4 text-[color:var(--primary)]" />
            <input type="date" value={selectedDate} onChange={handleDateChange} className="focus-ring bg-transparent text-sm font-medium text-[color:var(--text)]" />
          </label>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Completed" value={progress.completed} helper="Tasks done" icon={Clock3} tone="success" />
          <StatCard label="Missed" value={progress.missed} helper="Past due today" icon={Clock3} tone="accent" />
          <StatCard label="Total" value={progress.total} helper="Scheduled activities" icon={Clock3} />
        </div>
      </section>

      {!hasStoredHistory && selectedDate !== todayKey ? (
        <div className="glass-card rounded-[1.8rem] border border-[rgba(198,167,94,0.24)] bg-[rgba(198,167,94,0.08)] p-5">
          <p className="text-sm font-semibold text-[color:var(--text)]">Historical data expired</p>
          <p className="mt-2 text-sm leading-6 text-muted">This date is outside the retained history window, so you are seeing the default routine preview only.</p>
        </div>
      ) : null}

      <section className="space-y-4">
        {decoratedTasks.map((task) => (
          <TaskCard key={task.id} task={task} status={task.status} onComplete={handleComplete} allowComplete={isToday} now={now} />
        ))}
      </section>
    </div>
  )
}