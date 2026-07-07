import { TEAM_ROSTER } from '../../data/teams'

export default function TeamPicker({ selectedIds, onChange }) {
  function toggle(teamId) {
    if (selectedIds.includes(teamId)) {
      onChange(selectedIds.filter((id) => id !== teamId))
      return
    }
    const next = [...selectedIds, teamId]
    onChange(next.length > 2 ? next.slice(next.length - 2) : next)
  }

  return (
    <div className="grid grid-cols-4 gap-3">
      {TEAM_ROSTER.map((team) => {
        const selected = selectedIds.includes(team.id)
        return (
          <button
            key={team.id}
            type="button"
            onClick={() => toggle(team.id)}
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
