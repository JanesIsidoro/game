const STORAGE_KEY = 'terra:nickname'

export function loadNickname() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function saveNickname(nickname) {
  try {
    localStorage.setItem(STORAGE_KEY, nickname)
  } catch {
    // localStorage unavailable (private mode, quota) — non-fatal, skip persistence.
  }
}
