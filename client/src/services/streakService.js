const STORAGE_KEY = 'sandfield:streak'

const DEFAULT_RECORD = {
  currentStreak: 0,
  bestStreak: 0,
  lastSessionResult: null,
  lastPlayedAt: null,
  totalSessionsPlayed: 0,
  revealUnlockedAt: null,
  revealAcknowledged: true,
}

export function loadStreak() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_RECORD }
    return { ...DEFAULT_RECORD, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_RECORD }
  }
}

function saveStreak(record) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  return record
}

// One counted result per calendar day, so the 30-win streak can't be
// grinded out in a single sitting.
export function recordSessionResult(sessionWon) {
  const record = loadStreak()
  const today = new Date().toDateString()
  const lastPlayedDay = record.lastPlayedAt ? new Date(record.lastPlayedAt).toDateString() : null

  record.totalSessionsPlayed += 1
  record.lastSessionResult = sessionWon ? 'win' : 'loss'

  if (lastPlayedDay === today) {
    record.lastPlayedAt = Date.now()
    return saveStreak(record)
  }

  if (sessionWon) {
    record.currentStreak += 1
    record.bestStreak = Math.max(record.bestStreak, record.currentStreak)
  } else {
    record.currentStreak = 0
  }

  if (record.currentStreak >= 30 && record.revealUnlockedAt == null) {
    record.revealUnlockedAt = Date.now()
    record.revealAcknowledged = false
  }

  record.lastPlayedAt = Date.now()
  return saveStreak(record)
}

export function isRevealUnlocked(record) {
  return record.revealUnlockedAt != null && !record.revealAcknowledged
}

export function acknowledgeReveal() {
  const record = loadStreak()
  record.revealAcknowledged = true
  return saveStreak(record)
}
