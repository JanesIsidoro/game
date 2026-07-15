import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'
import GameMasterReveal from './GameMasterReveal'

export default function StreakRevealScreen() {
  const { streakRecord, acknowledgeRevealAndReturn } = useGame()
  const playClick = usePlayClick()

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-8 px-4 py-12">
      <GameMasterReveal
        bestStreak={streakRecord.bestStreak}
        totalSessionsPlayed={streakRecord.totalSessionsPlayed}
      />
      <button
        type="button"
        onClick={() => {
          playClick()
          acknowledgeRevealAndReturn()
        }}
        className="neon-border-green rounded-md bg-cyber-green px-6 py-3 text-sm font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110"
      >
        New Mission
      </button>
    </div>
  )
}
