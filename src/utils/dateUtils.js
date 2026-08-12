function formatDateWithOptions(date, options) {
  return new Intl.DateTimeFormat(undefined, options).format(date)
}

export function getTodayKey(referenceDate = new Date()) {
  const year = referenceDate.getFullYear()
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0')
  const day = String(referenceDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function dateKeyToDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(dateKey, amount) {
  const date = dateKeyToDate(dateKey)
  date.setDate(date.getDate() + amount)
  return getTodayKey(date)
}

export function compareDateKeys(left, right) {
  return dateKeyToDate(left).getTime() - dateKeyToDate(right).getTime()
}

export function isSameDate(left, right) {
  return left === right
}

export function minutesFromTime(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number)
  return hours * 60 + minutes
}

export function getCurrentMinutes(referenceDate = new Date()) {
  return referenceDate.getHours() * 60 + referenceDate.getMinutes()
}

export function formatTime(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return formatDateWithOptions(date, { hour: 'numeric', minute: '2-digit', hour12: true })
}

export function formatTimeRange(startTime, endTime) {
  if (!endTime) {
    return formatTime(startTime)
  }

  return `${formatTime(startTime)} – ${formatTime(endTime)}`
}

export function formatDateHeading(referenceDate = new Date()) {
  return formatDateWithOptions(referenceDate, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatClock(referenceDate = new Date()) {
  return formatDateWithOptions(referenceDate, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

export function formatShortDate(referenceDate = new Date()) {
  return formatDateWithOptions(referenceDate, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function formatLongDateFromKey(dateKey) {
  return formatDateHeading(dateKeyToDate(dateKey))
}

export function formatTimeFromIso(isoString) {
  if (!isoString) {
    return null
  }

  return formatDateWithOptions(new Date(isoString), { hour: 'numeric', minute: '2-digit', hour12: true })
}

export function getGreeting(referenceDate = new Date()) {
  const hour = referenceDate.getHours()

  if (hour < 12) {
    return 'Good Morning'
  }

  if (hour < 18) {
    return 'Good Afternoon'
  }

  return 'Good Evening'
}