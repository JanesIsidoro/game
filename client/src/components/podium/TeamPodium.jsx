import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'

const STEP_HEIGHTS = ['h-28', 'h-20']

export default function TeamPodium({ teams, teamScores }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-xs uppercase tracking-widest text-cyber-muted">Team Standings</p>
      <div className="flex items-end justify-center gap-4">
        {teamScores.map((team, index) => {
          const teamInfo = teams[team.teamId]
          return (
            <motion.div
              key={team.teamId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              className="flex flex-col items-center gap-2"
            >
              {index === 0 && <Trophy size={20} className="text-cyber-green" />}
              <div
                className={`flex ${STEP_HEIGHTS[index] ?? 'h-16'} w-28 flex-col items-center justify-end rounded-t-lg border px-2 pb-2 ${
                  index === 0 ? 'bg-cyber-green/10' : 'bg-cyber-panel'
                }`}
                style={{ borderColor: teamInfo?.color }}
              >
                <span className="text-sm font-bold" style={{ color: teamInfo?.color }}>
                  {teamInfo?.name}
                </span>
                <span className="text-xs text-cyber-muted">avg {team.teamRankingScore}</span>
                <span className="text-[10px] text-cyber-muted">total {team.teamTotal}</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
