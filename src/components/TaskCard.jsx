import { CheckCircle2, Circle, Clock3, PlayCircle, TriangleAlert } from 'lucide-react'
import { formatTimeFromIso, formatTimeRange } from '../utils/dateUtils.js'

const STATUS_META = {
  upcoming: { label: 'Upcoming', icon: Clock3, className: 'border-[color:var(--border)] bg-[color:var(--surface)]' },
  current: { label: 'Current', icon: PlayCircle, className: 'border-[rgba(198,167,94,0.36)] bg-[linear-gradient(180deg,rgba(198,167,94,0.14),rgba(255,255,255,0.9))] shadow-[0_20px_50px_rgba(198,167,94,0.18)]' },
  completed: { label: 'Completed', icon: CheckCircle2, className: 'border-[rgba(20,83,45,0.22)] bg-[rgba(20,83,45,0.06)] opacity-95' },
  missed: { label: 'Missed', icon: TriangleAlert, className: 'border-[rgba(185,28,28,0.24)] bg-[rgba(185,28,28,0.06)]' },
}

function CategoryBadge({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-3 py-1 text-xs font-medium text-[color:var(--text)]">
      <span>{icon}</span>
      <span>{label}</span>
    </span>
  )
}

export function TaskCard({ task, status, onComplete, allowComplete = true, compact = false, now }) {
  const meta = STATUS_META[status] ?? STATUS_META.upcoming
  const StatusIcon = meta.icon
  const recentlyCompleted = task.completedAt && now ? Date.now() - new Date(task.completedAt).getTime() < 12000 : false
  const canComplete = allowComplete && !task.completed && status !== 'missed'

  return (
    <article className={`glass-card ${meta.className} ${recentlyCompleted ? 'task-pop' : ''} rounded-[1.6rem] border p-4 sm:p-5`}>
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_18px_32px_rgba(11,61,46,0.18)]">
          <span className="text-lg">{task.icon}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge icon={task.icon} label={task.categoryLabel} />
            <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--text)]">
              <StatusIcon className="h-3.5 w-3.5" />
              {meta.label}
            </span>
          </div>

          <h3 className={`mt-3 text-lg font-semibold tracking-tight text-[color:var(--text)] ${compact ? 'sm:text-lg' : 'sm:text-xl'}`}>{task.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{task.purpose}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] px-3 py-1">
              <Clock3 className="h-3.5 w-3.5" />
              {formatTimeRange(task.startTime, task.endTime)}
            </span>

            {task.completedAt ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(20,83,45,0.2)] px-3 py-1 text-[color:var(--success)]">
                <Circle className="h-3.5 w-3.5" />
                Completed at {formatTimeFromIso(task.completedAt)}
              </span>
            ) : null}
          </div>

          {canComplete ? (
            <button type="button" className="focus-ring mt-4 inline-flex items-center gap-2 rounded-2xl bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-[0_16px_34px_rgba(11,61,46,0.22)] transition hover:bg-[color:var(--primary-strong)]" onClick={() => onComplete(task.id)}>
              <CheckCircle2 className="h-4 w-4" />
              Mark Complete
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}