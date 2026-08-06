import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useRoomSync } from './RoomSyncContext'
import { useStreak } from './StreakContext'
import { isRevealUnlocked } from '../services/streakService'

const GameContext = createContext(null)

function getPrefillRoomIdFromPath() {
  const match = window.location.pathname.match(/\/join\/([A-Za-z0-9-]+)/)
  return match ? decodeURIComponent(match[1]).toUpperCase() : ''
}

export function GameProvider({ children }) {
  const roomSync = useRoomSync()
  const streak = useStreak()
  const [prefillRoomId] = useState(getPrefillRoomIdFromPath)
  const [screenOverride, setScreenOverride] = useState(null) // null | 'streak_reveal'
  const [lastPodiumHandled, setLastPodiumHandled] = useState(null)
  const [viewScores, setViewScores] = useState(false)

  useEffect(() => {
    if (!roomSync.podium || roomSync.podium === lastPodiumHandled) return
    setLastPodiumHandled(roomSync.podium)
    const updated = streak.recordSessionResult(roomSync.podium.sessionWon)
    if (isRevealUnlocked(updated)) {
      setScreenOverride('streak_reveal')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomSync.podium, lastPodiumHandled])

  const screen = useMemo(() => {
    if (!roomSync.roomState) return roomSync.isReconnecting ? 'reconnecting' : 'landing'
    if (screenOverride === 'streak_reveal') return 'streak_reveal'
    return roomSync.roomState.screen
  }, [roomSync.roomState, roomSync.isReconnecting, screenOverride])

  function returnToLanding() {
    setScreenOverride(null)
    setLastPodiumHandled(null)
    roomSync.leaveRoom()
    roomSync.resetLocal()
  }

  function acknowledgeRevealAndReturn() {
    streak.acknowledgeReveal()
    returnToLanding()
  }

  const value = {
    ...roomSync,
    streakRecord: streak.record,
    screen,
    prefillRoomId,
    returnToLanding,
    acknowledgeRevealAndReturn,
    viewScores,
    openScores: () => setViewScores(true),
    closeScores: () => setViewScores(false),
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within a GameProvider')
  return ctx
}
