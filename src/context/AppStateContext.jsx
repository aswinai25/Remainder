import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { REMINDER_LEAD_OPTIONS } from '../data/routine.js'
import { useClock } from '../hooks/useClock.js'
import { formatTimeFromIso, getCurrentMinutes, getTodayKey, isSameDate } from '../utils/dateUtils.js'
import { clearAppSnapshot, loadAppSnapshot, saveAppSnapshot } from '../utils/storage.js'
import { AppStateContext } from './appStateContext.js'
import {
  createTaskDefinitions,
  buildRetentionWindow,
  createDailyRecord,
  createTaskLogKey,
  ensureRecordForDate,
  getReminderTriggerMinutes,
  pruneNotificationLog,
  pruneRecords,
  sortTaskDefinitions,
  syncRecordsWithDefinitions,
} from '../utils/taskUtils.js'

function createDefaultSettings() {
  return {
    profileName: 'Aswin',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time',
    notificationsEnabled: false,
    reminderLeadMinutes: 0,
    theme: 'system',
    hasSeenIntro: false,
  }
}

function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `task-${crypto.randomUUID()}`
  }

  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function toSlug(value) {
  return String(value || 'custom-task')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-task'
}

function normalizeTaskDefinition(task, fallbackOrder = 0) {
  const title = String(task?.title ?? '').trim() || 'Untitled reminder'
  const purpose = String(task?.purpose ?? '').trim()
  const categoryLabel = String(task?.categoryLabel ?? task?.category ?? 'Custom').trim() || 'Custom'
  const category = String(task?.category ?? toSlug(categoryLabel)).trim() || toSlug(title)

  return {
    id: String(task?.id ?? createTaskId()),
    title,
    purpose,
    category,
    categoryLabel,
    icon: String(task?.icon ?? '⏰').trim() || '⏰',
    startTime: String(task?.startTime ?? '09:00'),
    endTime: task?.endTime ? String(task.endTime) : null,
    order: Number.isFinite(task?.order) ? task.order : fallbackOrder,
  }
}

function normalizeTaskDefinitionsSnapshot(taskDefinitions) {
  const sourceDefinitions = Array.isArray(taskDefinitions) && taskDefinitions.length > 0 ? taskDefinitions : createTaskDefinitions()
  return sortTaskDefinitions(sourceDefinitions.map((definition, index) => normalizeTaskDefinition(definition, index)))
}

function createInitialState() {
  return {
    settings: createDefaultSettings(),
    taskDefinitions: createTaskDefinitions(),
    records: {},
    notificationLog: {},
    meta: { storageMode: 'local', lastSyncedDate: null },
  }
}

function normalizeState(snapshot, todayKey = getTodayKey()) {
  const baseState = createInitialState()
  const sourceState = snapshot && typeof snapshot === 'object' ? snapshot : {}

  let normalized = {
    ...baseState,
    settings: {
      ...baseState.settings,
      ...(sourceState.settings ?? {}),
    },
    taskDefinitions: normalizeTaskDefinitionsSnapshot(sourceState.taskDefinitions),
    records: sourceState.records && typeof sourceState.records === 'object' ? sourceState.records : {},
    notificationLog:
      sourceState.notificationLog && typeof sourceState.notificationLog === 'object'
        ? sourceState.notificationLog
        : {},
    meta: {
      ...baseState.meta,
      ...(sourceState.meta ?? {}),
    },
  }

  normalized.records = syncRecordsWithDefinitions(normalized.records, normalized.taskDefinitions)

  buildRetentionWindow(todayKey).forEach((dateKey) => {
    normalized.records[dateKey] = ensureRecordForDate(normalized.records, dateKey, normalized.taskDefinitions)
  })

  normalized.records = pruneRecords(normalized.records, todayKey)
  normalized.notificationLog = pruneNotificationLog(normalized.notificationLog, todayKey)
  normalized.meta.lastSyncedDate = todayKey

  if (!normalized.settings.timezone) {
    normalized.settings.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time'
  }

  return normalized
}

function updateRecordTasks(records, dateKey, updater) {
  const record = records[dateKey] ?? createDailyRecord(dateKey)
  return {
    ...records,
    [dateKey]: {
      ...record,
      tasks: record.tasks.map((task) => updater(task)),
    },
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'SYNC_DATE':
      if (isSameDate(state.meta.lastSyncedDate, action.todayKey)) {
        return state
      }
      return normalizeState(state, action.todayKey)

    case 'UPDATE_SETTING':
      return {
        ...state,
        settings: {
          ...state.settings,
          [action.key]: action.value,
        },
      }

    case 'FINISH_SETUP':
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.settings,
          hasSeenIntro: true,
        },
      }

    case 'COMPLETE_TASK':
      return {
        ...state,
        records: updateRecordTasks(state.records, action.dateKey, (task) => {
          if (task.id !== action.taskId || task.completed) {
            return task
          }

          return { ...task, completed: true, completedAt: action.completedAt }
        }),
      }

    case 'RESET_DAY': {
      const nextRecords = { ...state.records, [action.dateKey]: createDailyRecord(action.dateKey) }
      const nextLog = Object.fromEntries(
        Object.entries(state.notificationLog).filter(([key]) => !key.startsWith(`${action.dateKey}:`)),
      )

      return { ...state, records: nextRecords, notificationLog: nextLog }
    }

    case 'RESET_ALL_COMPLETIONS': {
      const nextRecords = Object.fromEntries(
        Object.entries(state.records).map(([dateKey]) => [dateKey, createDailyRecord(dateKey, state.taskDefinitions)]),
      )

      return { ...state, records: nextRecords, notificationLog: {} }
    }

    case 'ADD_TASK': {
      const nextTaskDefinitions = sortTaskDefinitions([...state.taskDefinitions, action.task])

      return {
        ...state,
        taskDefinitions: nextTaskDefinitions,
        records: syncRecordsWithDefinitions(state.records, nextTaskDefinitions),
      }
    }

    case 'UPDATE_TASK': {
      const nextTaskDefinitions = sortTaskDefinitions(
        state.taskDefinitions.map((task) => (task.id === action.task.id ? { ...task, ...action.task } : task)),
      )

      return {
        ...state,
        taskDefinitions: nextTaskDefinitions,
        records: syncRecordsWithDefinitions(state.records, nextTaskDefinitions),
      }
    }

    case 'DELETE_TASK': {
      const nextTaskDefinitions = state.taskDefinitions.filter((task) => task.id !== action.taskId)

      return {
        ...state,
        taskDefinitions: nextTaskDefinitions,
        records: syncRecordsWithDefinitions(state.records, nextTaskDefinitions),
      }
    }

    case 'RESET_TASK_LIBRARY': {
      const nextTaskDefinitions = createTaskDefinitions()

      return {
        ...state,
        taskDefinitions: nextTaskDefinitions,
        records: syncRecordsWithDefinitions(state.records, nextTaskDefinitions),
      }
    }

    case 'LOG_NOTIFICATION':
      return {
        ...state,
        notificationLog: {
          ...state.notificationLog,
          [action.logKey]: action.sentAt,
        },
      }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const now = useClock()
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const { snapshot, mode } = loadAppSnapshot()
    const normalized = normalizeState(snapshot, getTodayKey())

    return {
      ...normalized,
      meta: {
        ...normalized.meta,
        storageMode: mode,
      },
    }
  })
  const [notice, setNotice] = useState(null)
  const noticeTimerRef = useRef(null)
  const storageNoticeShownRef = useRef(false)

  useEffect(() => {
    const root = document.documentElement
    if (state.settings.theme === 'system') {
      root.removeAttribute('data-theme')
    } else {
      root.setAttribute('data-theme', state.settings.theme)
    }
  }, [state.settings.theme])

  useEffect(() => {
    dispatch({ type: 'SYNC_DATE', todayKey: getTodayKey(now) })
  }, [now])

  useEffect(() => {
    const saveResult = saveAppSnapshot(state)
    if (saveResult.mode !== 'local' && !storageNoticeShownRef.current) {
      storageNoticeShownRef.current = true
      setNotice({
        tone: 'warning',
        title: 'Storage fallback active',
        message: 'Browser storage is limited here, so changes will remain available for this session.',
      })
    }
  }, [state])

  useEffect(() => {
    if (!notice) {
      return undefined
    }

    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current)
    }

    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null)
    }, 4500)

    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [notice])

  useEffect(() => {
    const todayKey = getTodayKey(now)
    const todayRecord = state.records[todayKey]

    if (
      !todayRecord ||
      !state.settings.notificationsEnabled ||
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return undefined
    }

    const currentMinutes = getCurrentMinutes(now)
    const leadMinutes = state.settings.reminderLeadMinutes

    todayRecord.tasks.forEach((task) => {
      if (task.completed) {
        return
      }

      const triggerMinutes = getReminderTriggerMinutes(task, leadMinutes)
      if (triggerMinutes < 0 || currentMinutes !== triggerMinutes) {
        return
      }

      const logKey = createTaskLogKey(todayKey, task.id, leadMinutes)
      if (state.notificationLog[logKey]) {
        return
      }

      dispatch({ type: 'LOG_NOTIFICATION', logKey, sentAt: now.toISOString() })

      const title = 'Daily Routine Reminder'
      const body = leadMinutes === 0
        ? `${task.title} has started. ${task.endTime ? `${task.startTime} – ${task.endTime}` : task.startTime}`
        : `${task.title} starts in ${leadMinutes} minutes. ${task.startTime}`

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((registration) => {
            registration.showNotification(title, {
              body,
              icon: '/pwa-192.svg',
              badge: '/pwa-192.svg',
              data: { url: '/' },
            })
          })
          .catch(() => {
            new Notification(title, { body, icon: '/pwa-192.svg' })
          })
        return
      }

      new Notification(title, { body, icon: '/pwa-192.svg' })
    })

    return undefined
  }, [now, state.records, state.settings.notificationsEnabled, state.settings.reminderLeadMinutes, state.notificationLog])

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotice({ tone: 'warning', title: 'Notifications unavailable', message: 'This browser does not support the Notifications API.' })
      return 'unsupported'
    }

    try {
      const permission = await Notification.requestPermission()

      if (permission === 'granted') {
        setNotice({ tone: 'success', title: 'Notifications enabled', message: 'You will receive routine reminders when the browser is able to deliver them.' })
        return 'granted'
      }

      if (permission === 'denied') {
        setNotice({ tone: 'warning', title: 'Notifications blocked', message: 'You can still use the app normally. Reminders are disabled until permission changes.' })
        return 'denied'
      }

      return 'default'
    } catch {
      setNotice({ tone: 'warning', title: 'Notifications unavailable', message: 'Your browser could not complete the permission request.' })
      return 'error'
    }
  }, [])

  const finishSetup = useCallback(
    async ({ profileName, timezone, enableNotifications }) => {
      let nextNotificationsEnabled = Boolean(enableNotifications)

      if (enableNotifications) {
        const permission = await requestNotificationPermission()
        nextNotificationsEnabled = permission === 'granted'
      }

      dispatch({
        type: 'FINISH_SETUP',
        settings: {
          profileName: profileName || state.settings.profileName,
          timezone: timezone || state.settings.timezone,
          notificationsEnabled: nextNotificationsEnabled,
          reminderLeadMinutes: 0,
        },
      })

      setNotice({ tone: 'success', title: 'Your daily routine is ready', message: 'Today\'s tasks are generated and saved locally on this device.' })
    },
    [requestNotificationPermission, state.settings.profileName, state.settings.timezone],
  )

  const completeTask = useCallback(
    (dateKey, taskId) => {
      const record = state.records[dateKey]
      const task = record?.tasks.find((item) => item.id === taskId)

      if (!task || task.completed) {
        return
      }

      const completedAt = new Date().toISOString()

      dispatch({ type: 'COMPLETE_TASK', dateKey, taskId, completedAt })

      setNotice({ tone: 'success', title: 'Task completed', message: `${task.title} was marked complete at ${formatTimeFromIso(completedAt)}.` })
    },
    [state.records],
  )

  const resetDay = useCallback((dateKey) => {
    dispatch({ type: 'RESET_DAY', dateKey })
    setNotice({ tone: 'warning', title: 'Day reset', message: 'Task completion states for that day were cleared.' })
  }, [])

  const resetAllCompletionStates = useCallback(() => {
    dispatch({ type: 'RESET_ALL_COMPLETIONS' })
    setNotice({ tone: 'warning', title: 'All completion states cleared', message: 'The routine remains intact, but all saved completions were reset.' })
  }, [])

  const addTaskDefinition = useCallback((task) => {
    const normalizedTask = normalizeTaskDefinition(task, state.taskDefinitions.length)
    dispatch({ type: 'ADD_TASK', task: normalizedTask })
    setNotice({ tone: 'success', title: 'Task added', message: `${normalizedTask.title} was added to your routine.` })
  }, [state.taskDefinitions.length])

  const updateTaskDefinition = useCallback((task) => {
    const normalizedTask = normalizeTaskDefinition(task)
    dispatch({ type: 'UPDATE_TASK', task: normalizedTask })
    setNotice({ tone: 'success', title: 'Task updated', message: `${normalizedTask.title} was updated everywhere it appears.` })
  }, [])

  const deleteTaskDefinition = useCallback((taskId) => {
    dispatch({ type: 'DELETE_TASK', taskId })
    setNotice({ tone: 'warning', title: 'Task removed', message: 'The reminder was removed from your saved routine and history.' })
  }, [])

  const resetTaskLibrary = useCallback(() => {
    dispatch({ type: 'RESET_TASK_LIBRARY' })
    setNotice({ tone: 'success', title: 'Routine restored', message: 'The default routine template has been restored.' })
  }, [])

  const updateSetting = useCallback((key, value) => {
    dispatch({ type: 'UPDATE_SETTING', key, value })
  }, [])

  const ensureRecord = useCallback((dateKey) => state.records[dateKey] ?? createDailyRecord(dateKey, state.taskDefinitions), [state.records, state.taskDefinitions])

  const clearTodayData = useCallback(() => resetDay(getTodayKey(now)), [now, resetDay])

  const clearAllData = useCallback(() => {
    clearAppSnapshot()
    dispatch({ type: 'RESET_ALL_COMPLETIONS' })
    setNotice({ tone: 'success', title: 'Local data cleared', message: 'Daily completion states were reset on this device.' })
  }, [])

  const value = useMemo(
    () => ({
      state,
      now,
      todayKey: getTodayKey(now),
      notice,
      dismissNotice: () => setNotice(null),
      requestNotificationPermission,
      finishSetup,
      completeTask,
      resetDay,
      clearTodayData,
      clearAllData,
      resetAllCompletionStates,
      addTaskDefinition,
      updateTaskDefinition,
      deleteTaskDefinition,
      resetTaskLibrary,
      updateSetting,
      ensureRecord,
      taskDefinitions: state.taskDefinitions,
      leadOptions: REMINDER_LEAD_OPTIONS,
      notificationsSupported: typeof window !== 'undefined' && 'Notification' in window,
    }),
    [
      clearAllData,
      clearTodayData,
      addTaskDefinition,
      completeTask,
      deleteTaskDefinition,
      ensureRecord,
      finishSetup,
      notice,
      now,
      requestNotificationPermission,
      resetAllCompletionStates,
      resetTaskLibrary,
      resetDay,
      state,
      updateTaskDefinition,
      updateSetting,
    ],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
