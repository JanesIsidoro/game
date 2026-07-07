import { generateRoomId } from './services/idService.js'
import { DEFAULT_TEAM_IDS, getTeam, isValidTeamId } from './data/teams.js'
import { aggregateTeamScores } from './services/scoringService.js'

const rooms = new Map()

export function createPlayer({ socketId, nickname, avatarId }) {
  return {
    id: socketId,
    nickname: nickname?.trim() || 'Agent',
    avatarId: avatarId || 'default',
    teamId: null,
    connected: true,
    score: 0,
    answers: [],
  }
}

function resolveTeamIds(teamIds) {
  const unique = Array.isArray(teamIds) ? [...new Set(teamIds)].filter(isValidTeamId) : []
  if (unique.length !== 2) {
    console.warn(`[rooms] invalid teamIds=${JSON.stringify(teamIds)}, using default pair`)
    return DEFAULT_TEAM_IDS
  }
  return unique
}

export function createRoom({ hostSocketId, nickname, avatarId, teamIds }) {
  const roomId = generateRoomId()
  const [teamAId, teamBId] = resolveTeamIds(teamIds)
  const room = {
    roomId,
    hostSocketId,
    screen: 'lobby',
    createdAt: Date.now(),
    players: { [hostSocketId]: createPlayer({ socketId: hostSocketId, nickname, avatarId }) },
    teams: {
      [teamAId]: getTeam(teamAId),
      [teamBId]: getTeam(teamBId),
    },
    country: null,
    trivia: null,
  }
  autoAssignTeam(room)
  rooms.set(roomId, room)
  return room
}

// Balanced round-robin: assigns whichever unassigned player was added last to
// whichever of the room's two teams currently has fewer members (ties go to
// the first team). Runs incrementally at room creation and each join so team
// membership is visible in the lobby ahead of mission start.
export function autoAssignTeam(room) {
  const teamIds = Object.keys(room.teams)
  const counts = Object.fromEntries(teamIds.map((id) => [id, 0]))
  Object.values(room.players).forEach((player) => {
    if (player.teamId && counts[player.teamId] !== undefined) counts[player.teamId] += 1
  })
  const targetTeamId = teamIds.reduce((a, b) => (counts[a] <= counts[b] ? a : b))
  const unassignedPlayers = Object.values(room.players).filter((player) => !player.teamId)
  const lastUnassigned = unassignedPlayers[unassignedPlayers.length - 1]
  if (lastUnassigned) lastUnassigned.teamId = targetTeamId
  refreshTeamScores(room)
}

export function refreshTeamScores(room) {
  room.teamScores = aggregateTeamScores(room.players)
  return room.teamScores
}

export function getRoom(roomId) {
  return rooms.get(roomId)
}

export function removeRoom(roomId) {
  rooms.delete(roomId)
}

export function findRoomBySocketId(socketId) {
  for (const room of rooms.values()) {
    if (room.players[socketId]) return room
  }
  return null
}

export function reassignHostIfNeeded(room) {
  if (room.players[room.hostSocketId]?.connected) return
  const nextHost = Object.values(room.players).find((p) => p.connected)
  if (nextHost) {
    room.hostSocketId = nextHost.id
  }
}

// Strips internal-only fields (raw trivia questions/correct answers, pending
// answers) so clients never receive upcoming questions or answer keys ahead
// of the server-driven reveal.
export function serializeRoomState(room) {
  return {
    roomId: room.roomId,
    hostSocketId: room.hostSocketId,
    screen: room.screen,
    createdAt: room.createdAt,
    players: room.players,
    teams: room.teams,
    teamScores: room.teamScores ?? [],
    country: room.country,
    trivia: room.trivia
      ? {
          currentIndex: room.trivia.currentIndex,
          totalQuestions: room.trivia.questions.length,
          questionStartedAt: room.trivia.questionStartedAt,
          questionDeadline: room.trivia.questionDeadline,
        }
      : null,
  }
}

export function sanitizeQuestionForClient(question) {
  return {
    category: question.category,
    difficulty: question.difficulty,
    question: question.question,
    answers: question.answers,
  }
}
