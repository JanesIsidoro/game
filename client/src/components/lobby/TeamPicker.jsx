import { useState } from 'react'
import { useRoomSync } from '../../context/RoomSyncContext'
import { usePlayClick } from '../../hooks/useSound'

export default function TeamPicker({ selectedId, onSelect }) {
  const { teamCatalog, createTeam } = useRoomSync()
  const playClick = usePlayClick()
  const [newName, setNewName] = useState('')
  const [pending, setPending] = useState(false)

  async function handleCreate() {
    playClick()
    const trimmed = newName.trim()
    if (!trimmed || pending) return
    setPending(true)
    try {
      const team = await createTeam(trimmed)
      onSelect(team.id)
      setNewName('')
    } finally {
      setPending(false)
    }
  }

  if (!teamCatalog) {
    return <p className="text-xs text-cyber-muted">Loading teams…</p>
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-3">
        {teamCatalog.map((team) => {
          const selected = team.id === selectedId
          return (
            <button
              key={team.id}
              type="button"
              onClick={() => {
                playClick()
                onSelect(team.id)
              }}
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
      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              handleCreate()
            }
          }}
          maxLength={24}
          placeholder="New team name"
          className="flex-1 rounded-md border border-white/10 bg-cyber-bg px-3 py-2 text-sm text-cyber-text outline-none focus:border-cyber-cyan"
        />
        <button
          type="button"
          onClick={handleCreate}
          disabled={!newName.trim() || pending}
          className="rounded-md border border-white/10 px-3 py-2 text-xs uppercase tracking-wide text-cyber-muted transition hover:border-white/30 disabled:opacity-40"
        >
          {pending ? 'Creating…' : 'Create'}
        </button>
      </div>
    </div>
  )
}
