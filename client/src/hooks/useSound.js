import { useCallback } from 'react'
import { getAudioContext, playClick, playVictoryFanfare } from '../services/soundService'

// The first call always happens inside a real click handler, so this is also
// the natural place to create/resume the shared AudioContext (autoplay
// policies require the gesture).
export function usePlayClick() {
  return useCallback(() => {
    getAudioContext()
    playClick()
  }, [])
}

export function usePlayVictoryFanfare() {
  return useCallback(() => {
    getAudioContext()
    playVictoryFanfare()
  }, [])
}
