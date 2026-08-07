import { motion } from 'framer-motion'

const TIERS = [
  { key: 'easy', label: 'Easy', color: 'bg-cyber-green' },
  { key: 'medium', label: 'Medium', color: 'bg-cyber-cyan' },
  { key: 'hard', label: 'Hard', color: 'bg-cyber-red' },
]
const BAR_MAX_HEIGHT = 64

function TierBars({ difficultyScores, maxPoints }) {
  return (
    <div className="flex items-end gap-1.5">
      {TIERS.map((tier) => {
        const points = difficultyScores?.[tier.key]?.points ?? 0
        const height = maxPoints > 0 ? Math.max(4, Math.round((points / maxPoints) * BAR_MAX_HEIGHT)) : 4
        return (
          <div key={tier.key} className="flex flex-col items-center gap-1">
            <span className="text-[9px] text-cyber-muted">{points}</span>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height }}
              transition={{ delay: 0.2 }}
              className={`w-3 rounded-t-sm ${tier.color}`}
            />
          </div>
        )
      })}
    </div>
  )
}

function maxPointsAcross(entries) {
  return entries.reduce((max, scores) => {
    if (!scores) return max
    return TIERS.reduce((innerMax, tier) => Math.max(innerMax, scores[tier.key]?.points ?? 0), max)
  }, 0)
}

export default function DifficultyBreakdown({
  teams,
  teamScores,
  teamDifficultyScores,
  players,
  playerDifficultyScores,
}) {
  const topPlayers = Object.values(players)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  const teamMax = maxPointsAcross(teamScores.map((team) => teamDifficultyScores?.[team.teamId]))
  const playerMax = maxPointsAcross(topPlayers.map((player) => playerDifficultyScores?.[player.id]))

  return (
    <div className="flex w-full flex-col gap-4 rounded-lg border border-white/10 bg-cyber-panel/50 p-4">
      <p className="text-center text-xs uppercase tracking-widest text-cyber-muted">Score by Difficulty</p>

      <div className="flex justify-center gap-6">
        {teamScores.map((team) => {
          const teamInfo = teams[team.teamId]
          return (
            <div key={team.teamId} className="flex flex-col items-center gap-2">
              <TierBars difficultyScores={teamDifficultyScores?.[team.teamId]} maxPoints={teamMax} />
              <span className="text-[10px] font-bold" style={{ color: teamInfo?.color }}>
                {teamInfo?.name}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex justify-center gap-6 border-t border-white/10 pt-4">
        {topPlayers.map((player) => (
          <div key={player.id} className="flex flex-col items-center gap-2">
            <TierBars difficultyScores={playerDifficultyScores?.[player.id]} maxPoints={playerMax} />
            <span className="text-[10px] text-cyber-text">{player.nickname}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-4">
        {TIERS.map((tier) => (
          <div key={tier.key} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-sm ${tier.color}`} />
            <span className="text-[10px] text-cyber-muted">{tier.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
