export function StatCard({ label, value, helper, icon: Icon, tone = 'default' }) {
  const toneClasses = {
    default: 'bg-[color:var(--surface)]',
    accent: 'bg-[rgba(198,167,94,0.1)]',
    success: 'bg-[rgba(20,83,45,0.08)]',
  }

  return (
    <div className={`glass-card rounded-3xl p-4 sm:p-5 ${toneClasses[tone] ?? toneClasses.default}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">{value}</p>
          {helper ? <p className="mt-2 text-sm text-muted">{helper}</p> : null}
        </div>
        {Icon ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_16px_30px_rgba(11,61,46,0.18)]">
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>
    </div>
  )
}