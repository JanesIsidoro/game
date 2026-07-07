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
      <table className="mx-auto w-full max-w-2xl border-collapse text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-cyber-muted">
            <th className="px-4 py-2 text-left font-normal">#</th>
            <th className="px-4 py-2 text-left font-normal">Team</th>
            <th className="px-4 py-2 text-right font-normal">Score</th>
            <th className="px-4 py-2 text-right font-normal">Members</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team, index) => {
            const isLeading = index === 0 && team.teamRankingScore > 0
            const isMe = team.id === myTeamId
            return (
              <motion.tr
                key={team.id}
                layout
                className={isMe ? 'ring-1 ring-inset' : ''}
                style={isMe ? { '--tw-ring-color': team.color } : undefined}
              >
                <td className="px-4 py-1.5 text-cyber-muted">{index + 1}</td>
                <td className="px-4 py-1.5">
                  <span className="flex items-center gap-2">
                    {isLeading && <Trophy size={14} className="text-cyber-green" />}
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: team.color }} />
                    <span className="uppercase tracking-widest text-cyber-muted">{team.name}</span>
                  </span>
                </td>
                <td className="px-4 py-1.5 text-right font-bold" style={{ color: team.color }}>
                  {team.teamRankingScore}
                </td>
                <td className="px-4 py-1.5 text-right text-cyber-muted">{team.memberCount}</td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
