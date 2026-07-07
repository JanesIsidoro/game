import { TEAM_ROSTER } from '../../data/teams'

export default function TeamPicker({ teams = TEAM_ROSTER, selectedId, onSelect }) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {teams.map((team) => {
        const selected = team.id === selectedId
        return (
          <button
            key={team.id}
            type="button"
            onClick={() => onSelect(team.id)}
            className={`flex flex-col items-center gap-1 rounded-lg border p-3 transition ${
              selected
                ? 'border-current bg-cyber-panel-light'
                : 'border-white/10 bg-cyber-panel hover:border-white/30'
            }`}
            style={{ color: selected ? team.color : undefined }}
          >
            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: team.color }} />
            <span className="text-[10px] uppercase tracking-wide text-cyber-muted">{team.name}</span>
          </button>
        )
      })}
    </div>
  )
}
