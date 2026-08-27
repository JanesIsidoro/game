import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import {
  socket,
  emitCreateRoom,
  emitJoinRoom,
  emitRejoinRoom,
  emitStartMission,
  emitSubmitAnswer,
  emitLeaveRoom,
  emitReassignTeam,
  emitCreateTeam,
  emitListTeams,
  emitListTopics,
  emitListProviders,
} from '../services/socket'
import { getOrCreatePlayerToken, loadActiveRoomId, saveActiveRoomId, clearActiveRoomId } from '../services/sessionService'
import { loadNickname } from '../services/nicknameService'
import { buildJoinUrl } from '../services/qrService'

const RoomSyncContext = createContext(null)

// One stable id per browser profile, independent of socket.id (which changes
// on every reconnect) — this is what lets a refreshed client be re-linked to
// its existing player record instead of showing up as a brand-new fighter.
const playerToken = getOrCreatePlayerToken()

// Present only when this tab was opened by gamepoolhub's party-vote handoff
// (window.open(gameUrl + '?hubOrigin=...')). Used to report the created
// room's join URL back to the hub so voters can be auto-redirected without
// scanning a new QR code. Absent on a normal, direct visit.
const hubOrigin = new URLSearchParams(window.location.search).get('hubOrigin')

export function RoomSyncProvider({ children }) {
  const [playerId, setPlayerId] = useState(socket.id ?? null)
  const [roomState, setRoomState] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [questionResults, setQuestionResults] = useState(null)
  const [podium, setPodium] = useState(null)
  const [error, setError] = useState(null)
  const [teamCatalog, setTeamCatalog] = useState(null)
  const [topicCatalog, setTopicCatalog] = useState(null)
  const [providerCatalog, setProviderCatalog] = useState(null)
  const [isReconnecting, setIsReconnecting] = useState(() => Boolean(loadActiveRoomId()))
  const answeredIndexRef = useRef(null)
  const hasNotifiedHubRef = useRef(false)

  useEffect(() => {
    function onConnect() {
      setPlayerId(socket.id)
    }
    function onRoomState(state) {
      setRoomState(state)
      saveActiveRoomId(state.roomId)
      setIsReconnecting(false)

      if (hubOrigin && !hasNotifiedHubRef.current && state.hostSocketId === socket.id) {
        hasNotifiedHubRef.current = true
        window.opener?.postMessage(
          { type: 'GAMEPOOLHUB_ROOM_CREATED', roomCode: state.roomId, joinUrl: buildJoinUrl(state.roomId) },
          hubOrigin
        )
      }
    }
    function onQuestionNew(question) {
      setCurrentQuestion(question)
      setQuestionResults(null)
      answeredIndexRef.current = question?.alreadyAnswered ? question.index : null
    }
    function onQuestionResults(results) {
      setQuestionResults(results)
    }
    function onPodium(payload) {
      setPodium(payload)
    }
    function onError(payload) {
      setError(payload?.message ?? 'Something went wrong.')
      // If this error came back while we were attempting to resume a
      // remembered room, that room is gone/unreachable — stop retrying it
      // on the next load. Errors from other in-room actions leave it alone.
      setIsReconnecting((wasReconnecting) => {
        if (wasReconnecting) clearActiveRoomId()
        return false
      })
    }
    function onTeamsCatalog(catalog) {
      setTeamCatalog(catalog)
    }
    function onTopicsCatalog(catalog) {
      setTopicCatalog(catalog)
    }
    function onProvidersCatalog(catalog) {
      setProviderCatalog(catalog)
    }

    socket.on('connect', onConnect)
    socket.on('room:state', onRoomState)
    socket.on('question:new', onQuestionNew)
    socket.on('question:results', onQuestionResults)
    socket.on('game:podium', onPodium)
    socket.on('error', onError)
    socket.on('teams:catalog', onTeamsCatalog)
    socket.on('topics:catalog', onTopicsCatalog)
    socket.on('providers:catalog', onProvidersCatalog)
    emitListTeams()
    emitListTopics()
    emitListProviders()

    const activeRoomId = loadActiveRoomId()
    if (activeRoomId) {
      emitRejoinRoom({ roomId: activeRoomId, playerToken, nickname: loadNickname(), avatarId: undefined })
    }

    if (socket.connected) setPlayerId(socket.id)

    return () => {
      socket.off('connect', onConnect)
      socket.off('room:state', onRoomState)
      socket.off('question:new', onQuestionNew)
      socket.off('question:results', onQuestionResults)
      socket.off('game:podium', onPodium)
      socket.off('error', onError)
      socket.off('teams:catalog', onTeamsCatalog)
      socket.off('topics:catalog', onTopicsCatalog)
      socket.off('providers:catalog', onProvidersCatalog)
    }
  }, [])

  const createRoom = useCallback(({ nickname, avatarId, teamId }) => {
    setError(null)
    emitCreateRoom({ nickname, avatarId, teamId, playerToken })
  }, [])

  const joinRoom = useCallback(({ roomId, nickname, avatarId }) => {
    setError(null)
    emitJoinRoom({ roomId, nickname, avatarId, playerToken })
  }, [])

  const createTeam = useCallback(
    (name) =>
      new Promise((resolve, reject) => {
        emitCreateTeam(name, (response) => {
          if (response?.error) {
            reject(new Error(response.error))
            return
          }
          resolve(response.team)
        })
      }),
    [],
  )

  const startMission = useCallback(
    ({ difficulty, topics, provider } = {}) => {
      if (!roomState) return
      emitStartMission({ roomId: roomState.roomId, difficulty, topics, provider })
    },
    [roomState],
  )

  const listTopics = useCallback((providerId) => emitListTopics({ providerId }), [])

  const submitAnswer = useCallback(
    (answerIndex) => {
      if (!roomState || !currentQuestion) return
      answeredIndexRef.current = currentQuestion.index
      emitSubmitAnswer({ roomId: roomState.roomId, questionIndex: currentQuestion.index, answerIndex })
    },
    [roomState, currentQuestion],
  )

  const leaveRoom = useCallback(() => {
    emitLeaveRoom()
    clearActiveRoomId()
  }, [])

  const reassignTeam = useCallback(
    (playerSocketId, teamId) => {
      if (!roomState) return
      emitReassignTeam({ roomId: roomState.roomId, playerSocketId, teamId })
    },
    [roomState],
  )

  const resetLocal = useCallback(() => {
    setRoomState(null)
    setCurrentQuestion(null)
    setQuestionResults(null)
    setPodium(null)
    answeredIndexRef.current = null
    clearActiveRoomId()
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const value = {
    playerId,
    roomState,
    currentQuestion,
    questionResults,
    podium,
    error,
    isReconnecting,
    teamCatalog,
    topicCatalog,
    providerCatalog,
    listTopics,
    isHost: Boolean(roomState && playerId && roomState.hostSocketId === playerId),
    hasAnsweredCurrent: currentQuestion ? answeredIndexRef.current === currentQuestion.index : false,
    createRoom,
    joinRoom,
    startMission,
    submitAnswer,
    leaveRoom,
    reassignTeam,
    createTeam,
    resetLocal,
    clearError,
  }

  return <RoomSyncContext.Provider value={value}>{children}</RoomSyncContext.Provider>
}

export function useRoomSync() {
  const ctx = useContext(RoomSyncContext)
  if (!ctx) throw new Error('useRoomSync must be used within a RoomSyncProvider')
  return ctx
}
