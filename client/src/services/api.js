import { todayDateStr } from './dateUtils'

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001')

export async function fetchScoreboard(dateStr = todayDateStr()) {
  const res = await fetch(`${SERVER_URL}/api/scores?date=${dateStr}`)
  if (!res.ok) throw new Error('Failed to load scoreboard')
  return res.json()
}
