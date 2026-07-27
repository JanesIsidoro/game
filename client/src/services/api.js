const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001')

export async function fetchScoreboard() {
  const today = new Date()
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`

  const res = await fetch(`${SERVER_URL}/api/scores?date=${dateStr}`)
  if (!res.ok) throw new Error('Failed to load scoreboard')
  return res.json()
}
