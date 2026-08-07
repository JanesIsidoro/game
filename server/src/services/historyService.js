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

export async function recordSessionResult({
  roomId,
  country,
  sessionWon,
  teams,
  teamScores,
  players,
  playerDifficultyScores = {},
  teamDifficultyScores = {},
}) {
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
      difficultyScores: teamDifficultyScores[team.teamId] ?? null,
    })),
    playerResults: Object.values(players ?? {}).map((player) => ({
      nickname: player.nickname,
      avatarId: player.avatarId,
      teamId: player.teamId,
      score: player.score,
      difficultyScores: playerDifficultyScores[player.id] ?? null,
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
    easy_points: team.difficultyScores?.easy?.points ?? 0,
    medium_points: team.difficultyScores?.medium?.points ?? 0,
    hard_points: team.difficultyScores?.hard?.points ?? 0,
  }))
  const playerRows = entry.playerResults.map((player) => ({
    session_id: session.id,
    nickname: player.nickname,
    avatar_id: player.avatarId,
    team_id: player.teamId,
    score: player.score,
    easy_points: player.difficultyScores?.easy?.points ?? 0,
    medium_points: player.difficultyScores?.medium?.points ?? 0,
    hard_points: player.difficultyScores?.hard?.points ?? 0,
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

// Supabase rows come back snake_case with nested `team_results`/`player_results`;
// locally-persisted entries are already the camelCase shape written above.
function normalizeSession(raw) {
  if (!('session_won' in raw)) return raw

  return {
    sessionId: raw.id,
    // Supabase returns finished_at as an ISO timestamp string; getDailyScoreboard's day
    // filter compares against numeric epoch-ms bounds, so this must be converted here —
    // otherwise every comparison silently evaluates to false and no session ever matches.
    finishedAt: Date.parse(raw.finished_at),
    country: raw.country,
    sessionWon: raw.session_won,
    teamResults: (raw.team_results ?? []).map((team) => ({
      teamId: team.team_id,
      teamName: team.team_name,
      teamTotal: team.team_total,
      memberCount: team.member_count,
      teamRankingScore: team.team_ranking_score,
      difficultyScores: {
        easy: { points: team.easy_points ?? 0 },
        medium: { points: team.medium_points ?? 0 },
        hard: { points: team.hard_points ?? 0 },
      },
    })),
    playerResults: (raw.player_results ?? []).map((player) => ({
      nickname: player.nickname,
      avatarId: player.avatar_id,
      teamId: player.team_id,
      score: player.score,
      difficultyScores: {
        easy: { points: player.easy_points ?? 0 },
        medium: { points: player.medium_points ?? 0 },
        hard: { points: player.hard_points ?? 0 },
      },
    })),
  }
}

// Aggregates the day's best single-session score per team/player. There is no persisted
// leaderboard table, so this recomputes from session history on each request, filtered to
// the given calendar day.
//
// `dateStr` (YYYY-MM-DD) is treated as a calendar day in the server's own local timezone —
// matching how the client derives "today" from the browser's local date — rather than UTC.
// Sessions carry only a bare epoch-ms timestamp with no timezone, and players are expected to
// be in the same region as the server they're connected to, so this keeps "today" in sync
// between client and server without needing the client to send its UTC offset.
export async function getDailyScoreboard(dateStr) {
  const startMs = new Date(`${dateStr}T00:00:00`).getTime()
  const endMs = startMs + 24 * 60 * 60 * 1000

  const sessions = (await getSessionHistory())
    .map(normalizeSession)
    .filter((session) => session.finishedAt >= startMs && session.finishedAt < endMs)

  const teamMap = new Map()
  const playerMap = new Map()

  for (const session of sessions) {
    for (const team of session.teamResults ?? []) {
      const existing = teamMap.get(team.teamId) ?? {
        teamId: team.teamId,
        teamName: team.teamName,
        bestScore: 0,
        sessionsPlayed: 0,
        wins: 0,
      }
      existing.teamName = team.teamName ?? existing.teamName
      existing.bestScore = Math.max(existing.bestScore, team.teamRankingScore ?? 0)
      existing.sessionsPlayed += 1
      if (session.sessionWon) existing.wins += 1
      teamMap.set(team.teamId, existing)
    }

    for (const player of session.playerResults ?? []) {
      const existing = playerMap.get(player.nickname) ?? {
        nickname: player.nickname,
        avatarId: player.avatarId,
        bestScore: 0,
        sessionsPlayed: 0,
      }
      existing.avatarId = player.avatarId ?? existing.avatarId
      existing.bestScore = Math.max(existing.bestScore, player.score ?? 0)
      existing.sessionsPlayed += 1
      playerMap.set(player.nickname, existing)
    }
  }

  return {
    teams: [...teamMap.values()].sort((a, b) => b.bestScore - a.bestScore),
    players: [...playerMap.values()].sort((a, b) => b.bestScore - a.bestScore),
  }
}
