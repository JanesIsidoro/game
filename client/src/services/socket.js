import { io } from 'socket.io-client'

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

export const socket = io(SERVER_URL, {
  autoConnect: true,
})

export function emitCreateRoom({ nickname, avatarId }) {
  socket.emit('room:create', { nickname, avatarId })
}

export function emitJoinRoom({ roomId, nickname, avatarId }) {
  socket.emit('room:join', { roomId, nickname, avatarId })
}

export function emitStartMission(roomId) {
  socket.emit('mission:start', { roomId })
}

export function emitSubmitAnswer({ roomId, questionIndex, answerIndex }) {
  socket.emit('answer:submit', { roomId, questionIndex, answerIndex })
}

export function emitLeaveRoom() {
  socket.emit('room:leave')
}
