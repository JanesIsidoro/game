import {
  createRoom,
  getRoom,
  createPlayer,
  serializeRoomState,
  reassignHostIfNeeded,
  autoAssignTeam,
  refreshTeamScores,
  refreshRoomTeams,
  getAllRooms,
} from './rooms.js'
import { createTeam, getTeamRoster } from './services/teamsService.js'
import { startCutscene, recordAnswer, teardownRoom } from './gameLoop.js'

function broadcastRoomState(io, room) {
  io.to(room.roomId).emit('room:state', serializeRoomState(room))
}

function handleRoomCreate(io, socket, { nickname, avatarId, teamId } = {}) {
  const room = createRoom({ hostSocketId: socket.id, nickname, avatarId, teamId })
  socket.join(room.roomId)
  socket.data.roomId = room.roomId
  broadcastRoomState(io, room)
}

function handleRoomJoin(io, socket, { roomId, nickname, avatarId, teamId } = {}) {
  const room = getRoom(roomId)

  if (!room) {
    socket.emit('error', { message: 'Room not found. Check the code and try again.' })
    return
  }
  if (room.screen !== 'lobby') {
    socket.emit('error', { message: 'This mission has already launched.' })
    return
  }

  room.players[socket.id] = createPlayer({ socketId: socket.id, nickname, avatarId })
  if (teamId && room.teams[teamId]) {
    room.players[socket.id].teamId = teamId
    refreshTeamScores(room)
  } else {
    autoAssignTeam(room)
  }
  socket.join(room.roomId)
  socket.data.roomId = room.roomId
  broadcastRoomState(io, room)
}

async function handleTeamCreate(io, socket, { name } = {}, ack) {
  try {
    const team = await createTeam({ name })
    getAllRooms().forEach((room) => {
      refreshRoomTeams(room)
      broadcastRoomState(io, room)
    })
    io.emit('teams:catalog', getTeamRoster())
    if (typeof ack === 'function') ack({ team })
  } catch (err) {
    if (typeof ack === 'function') ack({ error: err.message || 'Could not create team.' })
  }
}

function handleMissionStart(io, socket, { roomId } = {}) {
  const room = getRoom(roomId)
  if (!room) {
    socket.emit('error', { message: 'Room not found.' })
    return
  }
  if (socket.id !== room.hostSocketId) {
    socket.emit('error', { message: 'Only the General can launch the mission.' })
    return
  }
  if (room.screen !== 'lobby') return

  startCutscene(io, room)
}

function handleTeamReassign(io, socket, { roomId, playerSocketId, teamId } = {}) {
  const room = getRoom(roomId)
  if (!room) return
  if (socket.id !== room.hostSocketId) {
    socket.emit('error', { message: 'Only the General can reassign fighters.' })
    return
  }
  if (room.screen !== 'lobby') return

  const player = room.players[playerSocketId]
  if (!player || !room.teams[teamId]) return

  player.teamId = teamId
  refreshTeamScores(room)
  broadcastRoomState(io, room)
}

function handleAnswerSubmit(socket, { roomId, questionIndex, answerIndex } = {}) {
  const room = getRoom(roomId)
  if (!room) return
  recordAnswer(room, socket.id, { questionIndex, answerIndex })
  socket.emit('answer:ack', { questionIndex, answerIndex })
}

function handleLeaveOrDisconnect(io, socket) {
  const { roomId } = socket.data
  if (!roomId) return

  const room = getRoom(roomId)
  if (!room) return

  const player = room.players[socket.id]
  if (player) player.connected = false

  reassignHostIfNeeded(room)

  const anyoneConnected = Object.values(room.players).some((p) => p.connected)
  if (!anyoneConnected && room.screen === 'lobby') {
    teardownRoom(roomId)
    return
  }

  broadcastRoomState(io, room)
}

export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    socket.emit('teams:catalog', getTeamRoster())
    socket.on('room:create', (payload) => handleRoomCreate(io, socket, payload))
    socket.on('room:join', (payload) => handleRoomJoin(io, socket, payload))
    socket.on('team:create', (payload, ack) => handleTeamCreate(io, socket, payload, ack))
    socket.on('mission:start', (payload) => handleMissionStart(io, socket, payload))
    socket.on('team:reassign', (payload) => handleTeamReassign(io, socket, payload))
    socket.on('answer:submit', (payload) => handleAnswerSubmit(socket, payload))
    socket.on('room:leave', () => handleLeaveOrDisconnect(io, socket))
    socket.on('disconnect', () => handleLeaveOrDisconnect(io, socket))
  })
}
