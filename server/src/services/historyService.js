import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const HISTORY_DIR = path.join(__dirname, '../../data')
const HISTORY_PATH = path.join(HISTORY_DIR, 'sessionHistory.json')

async function readHistory() {
  try {
    const raw = await readFile(HISTORY_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch (err) {
    if (err.code === 'ENOENT') return []
    throw err
  }
}

export async function recordSessionResult({ roomId, country, sessionWon, teams, teamScores }) {
  const entry = {
    sessionId: roomId,
    finishedAt: Date.now(),
    country: country?.name ?? null,
    sessionWon,
    teamResults: teamScores.map((team) => ({
      teamId: team.teamId,
      teamName: teams[team.teamId]?.name ?? team.teamId,
      teamTotal: team.teamTotal,
      memberCount: team.memberCount,
      teamRankingScore: team.teamRankingScore,
    })),
  }

  const history = await readHistory()
  history.push(entry)
  await mkdir(HISTORY_DIR, { recursive: true })
  await writeFile(HISTORY_PATH, JSON.stringify(history, null, 2))
  return entry
}

export async function getSessionHistory() {
  return readHistory()
}
