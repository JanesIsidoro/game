import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { useGame } from '../../context/GameContext'

export default function ScoreboardBar() {
  const { roomState, screen, playerId } = useGame()

  if (!roomState || screen === 'landing' || screen === 'streak_reveal') return null

  const myTeamId = roomState.players?.[playerId]?.teamId
  const scoresByTeam = Object.fromEntries((roomState.teamScores ?? []).map((team) => [team.teamId, team]))

  const teams = Object.values(roomState.teams ?? {})
    .map((team) => ({
      ...team,
      ...(scoresByTeam[team.id] ?? { teamTotal: 0, memberCount: 0, teamRankingScore: 0 }),
    }))
    .sort((a, b) => b.teamRankingScore - a.teamRankingScore)

  return (
    <div className="sticky top-0 z-30 w-full border-b border-white/10 bg-cyber-panel/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-2xl items-center justify-center gap-6 px-4 py-2">
        {teams.map((team, index) => {
          const isLeading = index === 0 && team.teamRankingScore > 0
          const isMe = team.id === myTeamId
          return (
            <motion.div
              key={team.id}
              layout
              className={`flex items-center gap-2 rounded-md px-2 py-1 ${
                isMe ? 'ring-1 ring-inset' : ''
              }`}
              style={isMe ? { '--tw-ring-color': team.color } : undefined}
            >
              {isLeading && <Trophy size={14} className="text-cyber-green" />}
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: team.color }} />
              <span className="text-xs uppercase tracking-widest text-cyber-muted">{team.name}</span>
              <span className="text-sm font-bold" style={{ color: team.color }}>
                {team.teamRankingScore}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
