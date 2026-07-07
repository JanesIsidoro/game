export const TOTAL_QUESTIONS = 15
export const QUESTION_DURATION_MS = 15000
export const BASE_CORRECT_POINTS = 100
export const MAX_SPEED_BONUS = 100
export const WIN_THRESHOLD = Math.round(0.7 * (BASE_CORRECT_POINTS + MAX_SPEED_BONUS) * TOTAL_QUESTIONS) // 2100

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function computeAnswerScore({ correct, timeMs, durationMs = QUESTION_DURATION_MS }) {
  if (!correct) return 0
  const speedFraction = clamp((durationMs - timeMs) / durationMs, 0, 1)
  const speedBonus = Math.round(MAX_SPEED_BONUS * speedFraction)
  return BASE_CORRECT_POINTS + speedBonus
}

export function assignTeams(players) {
  const teamIds = ['alpha', 'bravo']
  const playerIds = Object.keys(players)
  playerIds.forEach((id, index) => {
    players[id].teamId = teamIds[index % teamIds.length]
  })
  return players
}

export function aggregateTeamScores(players) {
  const totals = {}
  Object.values(players).forEach((player) => {
    if (!player.teamId) return
    if (!totals[player.teamId]) {
      totals[player.teamId] = { teamId: player.teamId, teamTotal: 0, memberCount: 0 }
    }
    totals[player.teamId].teamTotal += player.score
    totals[player.teamId].memberCount += 1
  })

  return Object.values(totals)
    .map((team) => ({
      ...team,
      teamRankingScore: Math.round(team.teamTotal / team.memberCount),
    }))
    .sort((a, b) => b.teamRankingScore - a.teamRankingScore)
}

export function determineWinner(players) {
  const teamScores = aggregateTeamScores(players)
  const topTeam = teamScores[0] ?? null

  const playerList = Object.values(players).sort((a, b) => b.score - a.score)
  const topPlayer = playerList[0] ?? null

  const sessionWon = topTeam ? topTeam.teamRankingScore >= WIN_THRESHOLD : false

  return {
    winningTeamId: topTeam?.teamId ?? null,
    teamScores,
    sessionWon,
    topPlayerId: topPlayer?.id ?? null,
  }
}
