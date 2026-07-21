import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import {
  socket,
  emitCreateRoom,
  emitJoinRoom,
  emitStartMission,
  emitSubmitAnswer,
  emitLeaveRoom,
  emitReassignTeam,
  emitCreateTeam,
  emitListTeams,
  emitListTopics,
  emitListProviders,
} from '../services/socket'

const RoomSyncContext = createContext(null)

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
  const answeredIndexRef = useRef(null)

  useEffect(() => {
    function onConnect() {
      setPlayerId(socket.id)
    }
    function onRoomState(state) {
      setRoomState(state)
    }
    function onQuestionNew(question) {
      setCurrentQuestion(question)
      setQuestionResults(null)
      answeredIndexRef.current = null
    }
    function onQuestionResults(results) {
      setQuestionResults(results)
    }
    function onPodium(payload) {
      setPodium(payload)
    }
    function onError(payload) {
      setError(payload?.message ?? 'Something went wrong.')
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
    emitCreateRoom({ nickname, avatarId, teamId })
  }, [])

  const joinRoom = useCallback(({ roomId, nickname, avatarId }) => {
    setError(null)
    emitJoinRoom({ roomId, nickname, avatarId })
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
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const value = {
    playerId,
    roomState,
    currentQuestion,
    questionResults,
    podium,
    error,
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
