import { generateRoomId } from './services/idService.js'
import { getTeamRoster, getTeamRosterMap, isValidTeamId } from './services/teamsService.js'
import { aggregateTeamScores } from './services/scoringService.js'

const rooms = new Map()

export function createPlayer({ socketId, nickname, avatarId, token }) {
  return {
    id: socketId,
    token: token ?? null,
    nickname: nickname?.trim() || 'Agent',
    avatarId: avatarId || 'default',
    teamId: null,
    connected: true,
    score: 0,
    answers: [],
  }
}

export function createRoom({ hostSocketId, nickname, avatarId, teamId, token }) {
  const roomId = generateRoomId()
  const hostTeamId = isValidTeamId(teamId) ? teamId : getTeamRoster()[0].id
  const room = {
    roomId,
    hostSocketId,
    screen: 'lobby',
    createdAt: Date.now(),
    players: { [hostSocketId]: createPlayer({ socketId: hostSocketId, nickname, avatarId, token }) },
    teams: getTeamRosterMap(),
    country: null,
    provider: null,
    trivia: null,
  }
  room.players[hostSocketId].teamId = hostTeamId
  refreshTeamScores(room)
  rooms.set(roomId, room)
  return room
}

// Re-snapshots room.teams from the current global catalog — called whenever a
// new team is created so every live room's picker/reassign-dropdown sees it.
export function refreshRoomTeams(room) {
  room.teams = getTeamRosterMap()
}

export function getAllRooms() {
  return Array.from(rooms.values())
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

export function findPlayerByToken(room, token) {
  if (!token) return null
  return Object.values(room.players).find((p) => p.token === token) ?? null
}

// Re-keys a player's entry in room.players from their old (stale) socket id to
// their new one after a reconnect, carrying over host status and any in-flight
// answer for the current question so a refresh mid-question doesn't drop it.
export function rebindPlayerSocket(room, oldSocketId, newSocketId) {
  const player = room.players[oldSocketId]
  if (!player) return null

  delete room.players[oldSocketId]
  player.id = newSocketId
  player.connected = true
  room.players[newSocketId] = player

  if (room.hostSocketId === oldSocketId) {
    room.hostSocketId = newSocketId
  }

  const pendingAnswers = room.trivia?.pendingAnswers
  if (pendingAnswers && oldSocketId in pendingAnswers) {
    pendingAnswers[newSocketId] = pendingAnswers[oldSocketId]
    delete pendingAnswers[oldSocketId]
  }

  return player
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
    provider: room.provider,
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
