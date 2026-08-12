import { AlertTriangle, CircleCheckBig, Info, X } from 'lucide-react'

const TONE_MAP = {
  success: { icon: CircleCheckBig, border: 'border-[rgba(20,83,45,0.22)]', background: 'bg-[rgba(20,83,45,0.08)]' },
  warning: { icon: AlertTriangle, border: 'border-[rgba(180,83,9,0.22)]', background: 'bg-[rgba(180,83,9,0.1)]' },
  info: { icon: Info, border: 'border-[color:var(--border)]', background: 'bg-[color:var(--surface)]' },
}

export function NotificationToast({ notice, onClose }) {
  if (!notice) {
    return null
  }

  const tone = TONE_MAP[notice.tone] ?? TONE_MAP.info
  const Icon = tone.icon

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] w-[min(92vw,24rem)]">
      <div className={`pointer-events-auto glass-card rounded-3xl border p-4 shadow-[0_24px_60px_rgba(11,61,46,0.16)] ${tone.border} ${tone.background}`}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white shadow-[0_16px_30px_rgba(11,61,46,0.2)]">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[color:var(--text)]">{notice.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{notice.message}</p>
          </div>
          <button type="button" className="focus-ring rounded-full p-2 text-muted transition hover:bg-white/60 hover:text-[color:var(--text)]" onClick={onClose} aria-label="Dismiss notification">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}