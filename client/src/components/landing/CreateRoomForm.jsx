import { useState } from 'react'
import { useGame } from '../../context/GameContext'
import AvatarPicker from '../lobby/AvatarPicker'
import TeamPicker from '../lobby/TeamPicker'
import { AVATARS } from '../../data/avatars'
import { DEFAULT_TEAM_IDS } from '../../data/teams'

export default function CreateRoomForm() {
  const { createRoom } = useGame()
  const [nickname, setNickname] = useState('')
  const [avatarId, setAvatarId] = useState(AVATARS[0].id)
  const [teamIds, setTeamIds] = useState(DEFAULT_TEAM_IDS)

  function handleSubmit(event) {
    event.preventDefault()
    if (!nickname.trim() || teamIds.length !== 2) return
    createRoom({ nickname: nickname.trim(), avatarId, teamIds })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-xs uppercase tracking-wide text-cyber-muted">
        Codename
        <input
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          maxLength={16}
          placeholder="Agent Nova"
          className="rounded-md border border-white/10 bg-cyber-bg px-3 py-2 text-sm text-cyber-text outline-none focus:border-cyber-cyan"
        />
      </label>

      <div className="flex flex-col gap-2 text-xs uppercase tracking-wide text-cyber-muted">
        Choose your avatar
        <AvatarPicker selectedId={avatarId} onSelect={setAvatarId} />
      </div>

      <div className="flex flex-col gap-2 text-xs uppercase tracking-wide text-cyber-muted">
        Choose two guardian teams
        <TeamPicker selectedIds={teamIds} onChange={setTeamIds} />
      </div>

      <button
        type="submit"
        disabled={!nickname.trim() || teamIds.length !== 2}
        className="mt-2 rounded-md bg-cyber-cyan py-2.5 text-sm font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110 disabled:opacity-40"
      >
        Become the General
      </button>
    </form>
  )
}
