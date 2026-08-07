import { useEffect, useRef } from 'react'
import { useGame } from '../../context/GameContext'
import { usePlayClick, usePlayVictoryFanfare } from '../../hooks/useSound'
import TeamPodium from './TeamPodium'
import GuardianPodium from './GuardianPodium'
import DifficultyBreakdown from './DifficultyBreakdown'
import StreakBanner from './StreakBanner'

export default function PodiumScreen() {
  const { podium, streakRecord, returnToLanding } = useGame()
  const playClick = usePlayClick()
  const playVictoryFanfare = usePlayVictoryFanfare()
  const hasPlayedFanfareRef = useRef(false)

  useEffect(() => {
    if (!podium?.sessionWon || hasPlayedFanfareRef.current) return
    hasPlayedFanfareRef.current = true
    playVictoryFanfare()
  }, [podium, playVictoryFanfare])

  if (!podium) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 text-sm uppercase tracking-widest text-cyber-muted">
        Tallying final results...
        <button
          type="button"
          onClick={() => {
            playClick()
            returnToLanding()
          }}
          className="neon-border-cyan rounded-md bg-cyber-cyan px-6 py-3 text-xs font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110"
        >
          Return to War Room
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center gap-8 px-4 py-12">
      <div className="flex flex-col items-center gap-2 text-center">
        <span
          className={`text-xs uppercase tracking-[0.3em] ${
            podium.sessionWon ? 'text-cyber-green' : 'text-cyber-red'
          }`}
        >
          {podium.sessionWon ? 'Country Saved' : 'Country Compromised'}
        </span>
        <h1 className="text-3xl font-bold">{podium.country?.name}</h1>
      </div>

      <TeamPodium teams={podium.teams} teamScores={podium.teamScores} />
      <GuardianPodium players={podium.players} />
      <DifficultyBreakdown
        teams={podium.teams}
        teamScores={podium.teamScores}
        teamDifficultyScores={podium.teamDifficultyScores}
        players={podium.players}
        playerDifficultyScores={podium.playerDifficultyScores}
      />
      <StreakBanner record={streakRecord} />

      <button
        type="button"
        onClick={() => {
          playClick()
          returnToLanding()
        }}
        className="neon-border-cyan mt-4 rounded-md bg-cyber-cyan px-6 py-3 text-sm font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110"
      >
        Return to War Room
      </button>
    </div>
  )
}
