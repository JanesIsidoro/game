import { createContext, useCallback, useContext, useState } from 'react'
import * as streakService from '../services/streakService'

const StreakContext = createContext(null)

export function StreakProvider({ children }) {
  const [record, setRecord] = useState(() => streakService.loadStreak())

  const recordSessionResult = useCallback((sessionWon) => {
    const updated = streakService.recordSessionResult(sessionWon)
    setRecord(updated)
    return updated
  }, [])

  const acknowledgeReveal = useCallback(() => {
    const updated = streakService.acknowledgeReveal()
    setRecord(updated)
    return updated
  }, [])

  const value = {
    record,
    recordSessionResult,
    acknowledgeReveal,
  }

  return <StreakContext.Provider value={value}>{children}</StreakContext.Provider>
}

export function useStreak() {
  const ctx = useContext(StreakContext)
  if (!ctx) throw new Error('useStreak must be used within a StreakProvider')
  return ctx
}
