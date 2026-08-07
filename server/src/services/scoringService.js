export const TOTAL_QUESTIONS = 15
export const QUESTION_DURATION_MS = 15000
export const BASE_CORRECT_POINTS = 100
export const MAX_SPEED_BONUS = 100
export const WIN_THRESHOLD = 1000

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function computeAnswerScore({ correct, timeMs, durationMs = QUESTION_DURATION_MS }) {
  if (!correct) return 0
  const speedFraction = clamp((durationMs - timeMs) / durationMs, 0, 1)
  const speedBonus = Math.round(MAX_SPEED_BONUS * speedFraction)
  return BASE_CORRECT_POINTS + speedBonus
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

const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard']

function emptyDifficultyTotals() {
  return {
    easy: { points: 0, correct: 0, total: 0 },
    medium: { points: 0, correct: 0, total: 0 },
    hard: { points: 0, correct: 0, total: 0 },
  }
}

export function computeDifficultyBreakdown(players) {
  const breakdown = {}
  Object.values(players).forEach((player) => {
    const totals = emptyDifficultyTotals()
    player.answers.forEach((answer) => {
      const tier = totals[answer.difficulty]
      if (!tier) return
      tier.points += answer.points
      tier.total += 1
      if (answer.correct) tier.correct += 1
    })
    breakdown[player.id] = totals
  })
  return breakdown
}

export function aggregateTeamDifficultyScores(players, playerDifficultyScores) {
  const sums = {}
  Object.values(players).forEach((player) => {
    if (!player.teamId) return
    const playerTotals = playerDifficultyScores[player.id]
    if (!playerTotals) return
    if (!sums[player.teamId]) {
      sums[player.teamId] = { memberCount: 0, totals: emptyDifficultyTotals() }
    }
    const team = sums[player.teamId]
    team.memberCount += 1
    DIFFICULTY_LEVELS.forEach((tier) => {
      team.totals[tier].points += playerTotals[tier].points
      team.totals[tier].correct += playerTotals[tier].correct
      team.totals[tier].total += playerTotals[tier].total
    })
  })

  const result = {}
  Object.entries(sums).forEach(([teamId, { memberCount, totals }]) => {
    const averaged = emptyDifficultyTotals()
    DIFFICULTY_LEVELS.forEach((tier) => {
      averaged[tier] = {
        points: Math.round(totals[tier].points / memberCount),
        correct: totals[tier].correct,
        total: totals[tier].total,
      }
    })
    result[teamId] = averaged
  })
  return result
}

export function determineWinner(players, teamScores = aggregateTeamScores(players)) {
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
