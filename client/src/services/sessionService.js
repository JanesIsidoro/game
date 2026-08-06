const TOKEN_STORAGE_KEY = 'terra:playerToken'
const ACTIVE_ROOM_STORAGE_KEY = 'terra:activeRoom'

export function getOrCreatePlayerToken() {
  try {
    const existing = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (existing) return existing

    const token = crypto.randomUUID()
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    return token
  } catch {
    return crypto.randomUUID()
  }
}

export function loadActiveRoomId() {
  try {
    return localStorage.getItem(ACTIVE_ROOM_STORAGE_KEY) ?? null
  } catch {
    return null
  }
}

export function saveActiveRoomId(roomId) {
  try {
    localStorage.setItem(ACTIVE_ROOM_STORAGE_KEY, roomId)
  } catch {
    // localStorage unavailable (private mode, quota) — non-fatal, skip persistence.
  }
}

export function clearActiveRoomId() {
  try {
    localStorage.removeItem(ACTIVE_ROOM_STORAGE_KEY)
  } catch {
    // localStorage unavailable — nothing to clear.
  }
}
