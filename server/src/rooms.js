import { generateRoomId } from './services/idService.js'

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

export function createRoom({ hostSocketId, nickname, avatarId }) {
  const roomId = generateRoomId()
  const room = {
    roomId,
    hostSocketId,
    screen: 'lobby',
    createdAt: Date.now(),
    players: { [hostSocketId]: createPlayer({ socketId: hostSocketId, nickname, avatarId }) },
    teams: {
      alpha: { id: 'alpha', name: 'Team Alpha', color: '#00e5ff' },
      bravo: { id: 'bravo', name: 'Team Bravo', color: '#ff2657' },
    },
    country: null,
    trivia: null,
  }
  rooms.set(roomId, room)
  return room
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
