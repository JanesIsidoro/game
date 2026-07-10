import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { getSupabaseClient } from './supabaseClient.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const HISTORY_DIR = path.join(__dirname, '../../data')
const HISTORY_PATH = path.join(HISTORY_DIR, 'sessionHistory.json')

async function readLocalHistory() {
  try {
    const raw = await readFile(HISTORY_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch (err) {
    if (err.code === 'ENOENT') return []
    throw err
  }
}

async function recordSessionResultLocal(entry) {
  const history = await readLocalHistory()
  history.push(entry)
  await mkdir(HISTORY_DIR, { recursive: true })
  await writeFile(HISTORY_PATH, JSON.stringify(history, null, 2))
}

export async function recordSessionResult({ roomId, country, sessionWon, teams, teamScores, players }) {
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
    playerResults: Object.values(players ?? {}).map((player) => ({
      nickname: player.nickname,
      avatarId: player.avatarId,
      teamId: player.teamId,
      score: player.score,
    })),
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    await recordSessionResultLocal(entry)
    return entry
  }

  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .insert({ room_id: roomId, country: entry.country, session_won: sessionWon })
    .select('id')
    .single()

  if (sessionError) throw sessionError

  const teamRows = entry.teamResults.map((team) => ({
    session_id: session.id,
    team_id: team.teamId,
    team_name: team.teamName,
    team_total: team.teamTotal,
    member_count: team.memberCount,
    team_ranking_score: team.teamRankingScore,
  }))
  const playerRows = entry.playerResults.map((player) => ({
    session_id: session.id,
    nickname: player.nickname,
    avatar_id: player.avatarId,
    team_id: player.teamId,
    score: player.score,
  }))

  const [teamInsert, playerInsert] = await Promise.all([
    teamRows.length ? supabase.from('team_results').insert(teamRows) : Promise.resolve({ error: null }),
    playerRows.length ? supabase.from('player_results').insert(playerRows) : Promise.resolve({ error: null }),
  ])
  if (teamInsert.error) throw teamInsert.error
  if (playerInsert.error) throw playerInsert.error

  return entry
}

export async function getSessionHistory() {
  const supabase = getSupabaseClient()
  if (!supabase) return readLocalHistory()

  const { data, error } = await supabase
    .from('sessions')
    .select('id, room_id, country, session_won, finished_at, team_results(*), player_results(*)')
    .order('finished_at', { ascending: false })
  if (error) throw error
  return data
}
