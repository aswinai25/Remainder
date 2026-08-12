const STORAGE_KEY = 'better-day:v1'

let memorySnapshot = null

function canUseLocalStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }

    const probeKey = '__better_day_probe__'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return true
  } catch {
    return false
  }
}

export function loadAppSnapshot() {
  if (canUseLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      return { snapshot: raw ? JSON.parse(raw) : null, mode: 'local' }
    } catch {
      return { snapshot: null, mode: 'local-error' }
    }
  }

  return { snapshot: memorySnapshot, mode: 'memory' }
}

export function saveAppSnapshot(snapshot) {
  const payload = JSON.stringify(snapshot)

  if (canUseLocalStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, payload)
      return { ok: true, mode: 'local' }
    } catch {
      memorySnapshot = snapshot
      return { ok: true, mode: 'memory' }
    }
  }

  memorySnapshot = snapshot
  return { ok: true, mode: 'memory' }
}

export function clearAppSnapshot() {
  if (canUseLocalStorage()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      memorySnapshot = null
    }
  } else {
    memorySnapshot = null
  }
}