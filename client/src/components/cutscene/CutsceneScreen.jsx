import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../../context/GameContext'
import ThreatMap from './ThreatMap'
import GameMasterSilhouette from './GameMasterSilhouette'
import BriefingOverlay from './BriefingOverlay'

// Roughly matches the server's CUTSCENE_DURATION_MS so the visuals wrap up
// right as the first question arrives.
const STEP_DURATIONS_MS = [1500, 2000, 2000, 2500]

export default function CutsceneScreen() {
  const { roomState } = useGame()
  const [step, setStep] = useState(0)
  const country = roomState?.country

  useEffect(() => {
    setStep(0)
    let elapsed = 0
    const timers = STEP_DURATIONS_MS.map((duration, index) => {
      elapsed += duration
      return setTimeout(() => setStep(index + 1), elapsed)
    })
    return () => timers.forEach(clearTimeout)
  }, [country?.name])

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 text-center">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-3"
          >
            <span className="text-glitch text-xs uppercase tracking-[0.4em] text-cyber-red">
              Incoming Transmission...
            </span>
            <div className="h-px w-40 animate-pulse-glow bg-cyber-red" />
          </motion.div>
        )}
        {step === 1 && <ThreatMap key="map" country={country} />}
        {step === 2 && <GameMasterSilhouette key="silhouette" />}
        {step >= 3 && <BriefingOverlay key="briefing" country={country} />}
      </AnimatePresence>
    </div>
  )
}
