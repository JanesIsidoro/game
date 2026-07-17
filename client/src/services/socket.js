import { io } from 'socket.io-client'

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001')

export const socket = io(SERVER_URL, {
  autoConnect: true,
})

export function emitCreateRoom({ nickname, avatarId, teamId }) {
  socket.emit('room:create', { nickname, avatarId, teamId })
}

export function emitJoinRoom({ roomId, nickname, avatarId }) {
  socket.emit('room:join', { roomId, nickname, avatarId })
}

export function emitCreateTeam(name, callback) {
  socket.emit('team:create', { name }, callback)
}

export function emitListTeams() {
  socket.emit('teams:list')
}

export function emitListTopics() {
  socket.emit('topics:list')
}

export function emitStartMission({ roomId, difficulty, topics }) {
  socket.emit('mission:start', { roomId, difficulty, topics })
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
