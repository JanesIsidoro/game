import { motion } from 'framer-motion'
import * as Icons from 'lucide-react'
import { getAvatar } from '../../data/avatars'

// Visual left-to-right order for a 1st/2nd/3rd podium: 2nd, 1st, 3rd.
const STEP_ORDER = [1, 0, 2]
const STEP_HEIGHTS = { 0: 'h-32', 1: 'h-24', 2: 'h-16' }
const STEP_COLORS = { 0: 'text-cyber-cyan', 1: 'text-cyber-muted', 2: 'text-cyber-red' }

export default function GuardianPodium({ players }) {
  const ranked = Object.values(players)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-xs uppercase tracking-widest text-cyber-muted">Guardian Podium</p>
      <div className="flex items-end justify-center gap-4">
        {STEP_ORDER.map((rank) => {
          const player = ranked[rank]
          if (!player) return <div key={rank} className="w-24" />
          const avatar = getAvatar(player.avatarId)
          const Icon = Icons[avatar.icon] ?? Icons.Shield
          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: rank * 0.15 }}
              className="flex flex-col items-center gap-2"
            >
              <Icon size={22} className={STEP_COLORS[rank]} />
              <span className="text-xs">{player.nickname}</span>
              <div
                className={`flex ${STEP_HEIGHTS[rank]} w-24 flex-col items-center justify-end rounded-t-lg border border-white/10 bg-cyber-panel pb-2`}
              >
                <span className="text-lg font-bold text-cyber-text">#{rank + 1}</span>
                <span className="text-xs text-cyber-muted">{player.score} pts</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
