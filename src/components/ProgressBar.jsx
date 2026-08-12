export function ProgressBar({ label, percent, tone = 'primary', sublabel }) {
  const fills = {
    primary: 'bg-[linear-gradient(90deg,var(--primary),var(--primary-strong))]',
    accent: 'bg-[linear-gradient(90deg,#c6a75e,#d6b86f)]',
    success: 'bg-[linear-gradient(90deg,var(--success),#6ee7b7)]',
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-[color:var(--text)]">{label}</span>
        <span className="text-muted">{percent}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[color:var(--surface-muted)]">
        <div className={`h-full rounded-full transition-all duration-500 ${fills[tone] ?? fills.primary}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
      </div>
      {sublabel ? <p className="text-sm text-muted">{sublabel}</p> : null}
    </div>
  )
}