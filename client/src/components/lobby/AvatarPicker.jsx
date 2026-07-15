import * as Icons from 'lucide-react'
import { usePlayClick } from '../../hooks/useSound'
import { AVATARS } from '../../data/avatars'

export default function AvatarPicker({ selectedId, onSelect }) {
  const playClick = usePlayClick()
  return (
    <div className="grid grid-cols-4 gap-3">
      {AVATARS.map((avatar) => {
        const Icon = Icons[avatar.icon] ?? Icons.Shield
        const selected = avatar.id === selectedId
        return (
          <button
            key={avatar.id}
            type="button"
            onClick={() => {
              playClick()
              onSelect(avatar.id)
            }}
            className={`flex flex-col items-center gap-1 rounded-lg border p-3 transition ${
              selected
                ? 'neon-border-cyan border-cyber-cyan bg-cyber-panel-light'
                : 'border-white/10 bg-cyber-panel hover:border-cyber-cyan/40'
            }`}
          >
            <Icon size={22} style={{ color: avatar.color }} />
            <span className="text-[10px] uppercase tracking-wide text-cyber-muted">{avatar.label}</span>
          </button>
        )
      })}
    </div>
  )
}
