import { io } from 'socket.io-client'

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001')

export const socket = io(SERVER_URL, {
  autoConnect: true,
})

export function emitCreateRoom({ nickname, avatarId, teamId, playerToken }) {
  socket.emit('room:create', { nickname, avatarId, teamId, playerToken })
}

export function emitJoinRoom({ roomId, nickname, avatarId, playerToken }) {
  socket.emit('room:join', { roomId, nickname, avatarId, playerToken })
}

export function emitRejoinRoom({ roomId, playerToken, nickname, avatarId }) {
  socket.emit('room:rejoin', { roomId, playerToken, nickname, avatarId })
}

export function emitCreateTeam(name, callback) {
  socket.emit('team:create', { name }, callback)
}

export function emitListTeams() {
  socket.emit('teams:list')
}

export function emitListTopics({ providerId } = {}) {
  socket.emit('topics:list', { providerId })
}

export function emitListProviders() {
  socket.emit('providers:list')
}

export function emitStartMission({ roomId, difficulty, topics, provider }) {
  socket.emit('mission:start', { roomId, difficulty, topics, provider })
}

export function emitSubmitAnswer({ roomId, questionIndex, answerIndex }) {
  socket.emit('answer:submit', { roomId, questionIndex, answerIndex })
}

export function emitLeaveRoom() {
  socket.emit('room:leave')
}

export function emitReassignTeam({ roomId, playerSocketId, teamId }) {
  socket.emit('team:reassign', { roomId, playerSocketId, teamId })
}
