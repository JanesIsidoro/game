import * as Icons from 'lucide-react'
import { getAvatar } from '../../data/avatars'

export default function PlayerRoster({ players, hostSocketId, teams, isHost, onReassign }) {
  const playerList = Object.values(players)
  const teamIds = Object.keys(teams ?? {})

  return (
    <ul className="flex flex-col gap-2">
      {playerList.map((player) => {
        const avatar = getAvatar(player.avatarId)
        const Icon = Icons[avatar.icon] ?? Icons.Shield
        const isPlayerHost = player.id === hostSocketId
        const team = teams?.[player.teamId]
        return (
          <li
            key={player.id}
            className={`flex items-center justify-between rounded-md border px-3 py-2 ${
              player.connected
                ? 'border-white/10 bg-cyber-panel-light'
                : 'border-white/5 bg-cyber-panel/50 opacity-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Icon size={18} style={{ color: avatar.color }} />
              <span className="text-sm">{player.nickname}</span>
              {isPlayerHost && (
                <span className="rounded bg-cyber-cyan/20 px-1.5 py-0.5 text-[10px] uppercase text-cyber-cyan">
                  General
                </span>
              )}
              {team && (
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] uppercase"
                  style={{ color: team.color, backgroundColor: `color-mix(in srgb, ${team.color} 20%, transparent)` }}
                >
                  {team.name}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isHost && (
                <select
                  value={player.teamId ?? ''}
                  onChange={(event) => onReassign(player.id, event.target.value)}
                  className="rounded border border-white/10 bg-cyber-bg px-1.5 py-1 text-[10px] uppercase tracking-wide text-cyber-muted outline-none focus:border-cyber-cyan"
                >
                  {teamIds.map((id) => (
                    <option key={id} value={id}>
                      {teams[id].name}
                    </option>
                  ))}
                </select>
              )}
              <span className={`h-2 w-2 rounded-full ${player.connected ? 'bg-cyber-green' : 'bg-cyber-muted'}`} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
