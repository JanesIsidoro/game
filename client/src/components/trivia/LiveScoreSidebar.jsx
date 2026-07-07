import * as Icons from 'lucide-react'
import { getAvatar } from '../../data/avatars'
import { useGame } from '../../context/GameContext'

export default function LiveScoreSidebar({ players }) {
  const { playerId } = useGame()
  const ranked = Object.values(players).sort((a, b) => b.score - a.score)

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-white/10 bg-cyber-panel/70 p-4">
      <p className="text-xs uppercase tracking-widest text-cyber-muted">Live Standings</p>
      <ul className="flex flex-col gap-2">
        {ranked.map((player, position) => {
          const avatar = getAvatar(player.avatarId)
          const Icon = Icons[avatar.icon] ?? Icons.Shield
          const isMe = player.id === playerId
          return (
            <li
              key={player.id}
              className={`flex items-center justify-between rounded-md px-2 py-1 text-sm ${
                isMe ? 'bg-cyber-cyan/10 text-cyber-cyan' : 'text-cyber-text'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-[10px] text-cyber-muted">#{position + 1}</span>
                <Icon size={14} style={{ color: avatar.color }} />
                {player.nickname}
              </span>
              <span className="font-bold">{player.score}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
