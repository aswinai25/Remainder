import { useMemo, useState } from 'react'
import { PencilLine, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react'
import { useAppState } from '../context/useAppState.js'
import { formatTimeRange } from '../utils/dateUtils.js'
import { sortTaskDefinitions } from '../utils/taskUtils.js'

function createEmptyForm() {
  return {
    title: '',
    purpose: '',
    categoryLabel: 'Custom',
    icon: '⏰',
    startTime: '09:00',
    endTime: '',
  }
}

function toSlug(value) {
  return String(value || 'custom-task')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-task'
}

export function TaskManager() {
  const { taskDefinitions, addTaskDefinition, updateTaskDefinition, deleteTaskDefinition, resetTaskLibrary } = useAppState()
  const [form, setForm] = useState(createEmptyForm)
  const [editingTaskId, setEditingTaskId] = useState(null)

  const sortedTasks = useMemo(() => sortTaskDefinitions(taskDefinitions), [taskDefinitions])

  function handleStartCreate() {
    setEditingTaskId(null)
    setForm(createEmptyForm())
  }

  function handleEditTask(task) {
    setEditingTaskId(task.id)
    setForm({
      title: task.title,
      purpose: task.purpose,
      categoryLabel: task.categoryLabel,
      icon: task.icon,
      startTime: task.startTime,
      endTime: task.endTime ?? '',
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      id: editingTaskId ?? undefined,
      title: form.title.trim(),
      purpose: form.purpose.trim(),
      category: toSlug(form.categoryLabel),
      categoryLabel: form.categoryLabel.trim() || 'Custom',
      icon: form.icon.trim() || '⏰',
      startTime: form.startTime,
      endTime: form.endTime.trim() || null,
    }

    if (!payload.title || !payload.startTime) {
      return
    }

    if (editingTaskId) {
      updateTaskDefinition(payload)
    } else {
      addTaskDefinition(payload)
    }

    handleStartCreate()
  }

  function handleDeleteTask(task) {
    if (window.confirm(`Delete "${task.title}" from your routine?`)) {
      deleteTaskDefinition(task.id)
      if (editingTaskId === task.id) {
        handleStartCreate()
      }
    }
  }

  return (
    <section className="glass-card rounded-[2rem] p-6 sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--primary)]">Tasks</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">Manage reminder tasks</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Create, edit, or remove reminders without changing the app structure. Changes are saved locally and reflected in the schedule immediately.</p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-4 py-3 text-sm text-[color:var(--text)]">
          <span className="font-semibold">{sortedTasks.length}</span>
          <span className="text-muted">reminders active</span>
        </div>
      </div>

      <form className="mt-6 grid gap-4 rounded-[1.6rem] border border-[color:var(--border)] bg-[color:var(--surface-muted)] p-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="block space-y-2 sm:col-span-2">
          <span className="text-sm font-medium text-[color:var(--text)]">Title</span>
          <input
            type="text"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
            placeholder="Focus block"
          />
        </label>

        <label className="block space-y-2 sm:col-span-2">
          <span className="text-sm font-medium text-[color:var(--text)]">Description</span>
          <input
            type="text"
            value={form.purpose}
            onChange={(event) => setForm((current) => ({ ...current, purpose: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
            placeholder="What should this reminder help you do?"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-[color:var(--text)]">Category label</span>
          <input
            type="text"
            value={form.categoryLabel}
            onChange={(event) => setForm((current) => ({ ...current, categoryLabel: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
            placeholder="Productivity"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-[color:var(--text)]">Emoji</span>
          <input
            type="text"
            value={form.icon}
            onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
            placeholder="⏰"
            maxLength={2}
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-[color:var(--text)]">Start time</span>
          <input
            type="time"
            value={form.startTime}
            onChange={(event) => setForm((current) => ({ ...current, startTime: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-[color:var(--text)]">End time</span>
          <input
            type="time"
            value={form.endTime}
            onChange={(event) => setForm((current) => ({ ...current, endTime: event.target.value }))}
            className="focus-ring w-full rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm text-[color:var(--text)]"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[color:var(--primary-strong)]">
            {editingTaskId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingTaskId ? 'Save task' : 'Add task'}
          </button>

          {editingTaskId ? (
            <button type="button" className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm font-semibold text-[color:var(--text)] transition hover:bg-[color:var(--surface-muted)]" onClick={handleStartCreate}>
              <X className="h-4 w-4" />
              Cancel edit
            </button>
          ) : null}

          <button type="button" className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-sm font-semibold text-[color:var(--text)] transition hover:bg-[color:var(--surface-muted)]" onClick={resetTaskLibrary}>
            <RotateCcw className="h-4 w-4" />
            Restore defaults
          </button>
        </div>
      </form>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {sortedTasks.map((task) => (
          <article key={task.id} className="rounded-[1.6rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-4 shadow-[0_14px_34px_rgba(11,61,46,0.08)]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface-muted)] px-3 py-1 text-xs font-medium text-[color:var(--text)]">
                    <span>{task.icon}</span>
                    <span>{task.categoryLabel}</span>
                  </span>
                  <span className="text-xs uppercase tracking-[0.18em] text-muted">{formatTimeRange(task.startTime, task.endTime)}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-[color:var(--text)]">{task.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{task.purpose || 'No description provided.'}</p>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[color:var(--border)] bg-white text-[color:var(--text)] transition hover:bg-[color:var(--surface-muted)]" onClick={() => handleEditTask(task)} aria-label={`Edit ${task.title}`}>
                  <PencilLine className="h-4 w-4" />
                </button>
                <button type="button" className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[rgba(185,28,28,0.2)] bg-[rgba(185,28,28,0.06)] text-[color:var(--danger)] transition hover:bg-[rgba(185,28,28,0.12)]" onClick={() => handleDeleteTask(task)} aria-label={`Delete ${task.title}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}