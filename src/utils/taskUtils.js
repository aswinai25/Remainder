import { ROUTINE } from '../data/routine.js'
import { addDays, compareDateKeys, getCurrentMinutes, getTodayKey, minutesFromTime } from './dateUtils.js'

function createTaskDefinitionFromRoutineItem(item, order) {
  return {
    id: item.id,
    title: item.title,
    purpose: item.purpose,
    category: item.category,
    categoryLabel: item.categoryLabel,
    icon: item.icon,
    startTime: item.startTime,
    endTime: item.endTime ?? null,
    order,
  }
}

export function sortTaskDefinitions(taskDefinitions) {
  return [...taskDefinitions]
    .sort((left, right) => {
      const timeDelta = minutesFromTime(left.startTime) - minutesFromTime(right.startTime)
      if (timeDelta !== 0) {
        return timeDelta
      }

      if (left.order !== right.order) {
        return left.order - right.order
      }

      return left.title.localeCompare(right.title)
    })
    .map((definition, order) => ({ ...definition, order }))
}

export function createTaskDefinitions(sourceDefinitions = ROUTINE) {
  return sortTaskDefinitions(sourceDefinitions.map((item, order) => createTaskDefinitionFromRoutineItem(item, order)))
}

function createTaskFromDefinition(dateKey, item, order) {
  return {
    id: `${dateKey}-${item.id}`,
    templateId: item.id,
    routineId: item.id,
    date: dateKey,
    title: item.title,
    purpose: item.purpose,
    category: item.category,
    categoryLabel: item.categoryLabel,
    icon: item.icon,
    startTime: item.startTime,
    endTime: item.endTime ?? null,
    reminderOnly: !item.endTime,
    order,
    completed: false,
    completedAt: null,
  }
}

export function sortTasks(tasks) {
  return [...tasks].sort((left, right) => {
    const timeDelta = minutesFromTime(left.startTime) - minutesFromTime(right.startTime)
    if (timeDelta !== 0) {
      return timeDelta
    }

    if (left.order !== right.order) {
      return left.order - right.order
    }

    return left.title.localeCompare(right.title)
  })
}

export function createDailyRecord(dateKey, taskDefinitions = ROUTINE) {
  const tasks = taskDefinitions.map((item, index) => createTaskFromDefinition(dateKey, item, index))

  return { date: dateKey, createdAt: new Date().toISOString(), tasks: sortTasks(tasks) }
}

export function mergeDailyRecord(existingRecord, generatedRecord) {
  if (!existingRecord) {
    return generatedRecord
  }

  const existingByTemplateId = new Map((existingRecord.tasks ?? []).map((task) => [task.templateId ?? task.routineId ?? task.id, task]))

  return {
    ...generatedRecord,
    createdAt: existingRecord.createdAt ?? generatedRecord.createdAt,
    tasks: generatedRecord.tasks.map((task) => {
      const previousTask = existingByTemplateId.get(task.templateId ?? task.routineId ?? task.id)

      if (!previousTask) {
        return task
      }

      return { ...task, completed: Boolean(previousTask.completed), completedAt: previousTask.completedAt ?? null }
    }),
  }
}

export function ensureRecordForDate(records, dateKey, taskDefinitions = ROUTINE) {
  return mergeDailyRecord(records[dateKey], createDailyRecord(dateKey, taskDefinitions))
}

export function syncRecordsWithDefinitions(records, taskDefinitions) {
  return Object.fromEntries(
    Object.entries(records).map(([dateKey, record]) => [dateKey, mergeDailyRecord(record, createDailyRecord(dateKey, taskDefinitions))]),
  )
}

export function deriveTaskStatus(task, dateKey, now = new Date(), todayKey = getTodayKey(now)) {
  if (task.completed) {
    return 'completed'
  }

  const dateComparison = compareDateKeys(dateKey, todayKey)
  if (dateComparison < 0) {
    return 'missed'
  }

  if (dateComparison > 0) {
    return 'upcoming'
  }

  const currentMinutes = getCurrentMinutes(now)
  const startMinutes = minutesFromTime(task.startTime)
  const endMinutes = task.endTime ? minutesFromTime(task.endTime) : null

  if (endMinutes === null) {
    if (currentMinutes === startMinutes) {
      return 'current'
    }

    return currentMinutes < startMinutes ? 'upcoming' : 'missed'
  }

  if (currentMinutes < startMinutes) {
    return 'upcoming'
  }

  if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
    return 'current'
  }

  return 'missed'
}

export function decorateTasks(record, now = new Date()) {
  const todayKey = getTodayKey(now)
  return sortTasks(record.tasks).map((task) => ({ ...task, status: deriveTaskStatus(task, record.date, now, todayKey) }))
}

export function getCurrentTasks(tasks) {
  return tasks.filter((task) => task.status === 'current')
}

export function getNextUpcomingTask(tasks) {
  return tasks.find((task) => task.status === 'upcoming') ?? null
}

export function getDailyProgress(tasks) {
  const total = tasks.length
  const completed = tasks.filter((task) => task.status === 'completed').length
  const missed = tasks.filter((task) => task.status === 'missed').length
  const upcoming = tasks.filter((task) => task.status === 'upcoming').length

  return { total, completed, missed, upcoming, percent: total ? Math.round((completed / total) * 100) : 0 }
}

export function getCategoryProgress(tasks) {
  const groups = new Map()

  tasks.forEach((task) => {
    const entry = groups.get(task.category) ?? {
      category: task.category,
      label: task.categoryLabel,
      icon: task.icon,
      total: 0,
      completed: 0,
      order: task.order,
    }

    entry.total += 1

    if (task.status === 'completed') {
      entry.completed += 1
    }

    entry.order = Math.min(entry.order, task.order)
    groups.set(task.category, entry)
  })

  return [...groups.values()].sort((left, right) => left.order - right.order).map((entry) => ({
    ...entry,
    percent: entry.total ? Math.round((entry.completed / entry.total) * 100) : 0,
  }))
}

export function computeStreak(records, todayKey = getTodayKey()) {
  const todayRecord = records[todayKey]
  const startKey = todayRecord && todayRecord.tasks.every((task) => task.completed) ? todayKey : addDays(todayKey, -1)

  let cursor = startKey
  let streak = 0

  while (records[cursor] && records[cursor].tasks.every((task) => task.completed)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }

  return streak
}

export function pruneRecords(records, todayKey = getTodayKey()) {
  const keepFrom = addDays(todayKey, -2)
  return Object.fromEntries(
    Object.entries(records).filter(([dateKey]) => compareDateKeys(dateKey, keepFrom) >= 0 || compareDateKeys(dateKey, todayKey) > 0),
  )
}

export function pruneNotificationLog(notificationLog, todayKey = getTodayKey()) {
  const keepFrom = addDays(todayKey, -2)
  return Object.fromEntries(
    Object.entries(notificationLog).filter(([logKey]) => {
      const [dateKey] = logKey.split(':')
      return compareDateKeys(dateKey, keepFrom) >= 0 || compareDateKeys(dateKey, todayKey) > 0
    }),
  )
}

export function buildRetentionWindow(todayKey = getTodayKey()) {
  return [addDays(todayKey, -2), addDays(todayKey, -1), todayKey]
}

export function createTaskLogKey(dateKey, taskId, leadMinutes) {
  return `${dateKey}:${taskId}:${leadMinutes}`
}

export function getReminderTriggerMinutes(task, leadMinutes) {
  return minutesFromTime(task.startTime) - leadMinutes
}