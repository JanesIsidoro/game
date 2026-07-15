import { useState } from 'react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'
import AvatarPicker from '../lobby/AvatarPicker'
import TeamPicker from '../lobby/TeamPicker'
import { AVATARS } from '../../data/avatars'

export default function JoinRoomForm() {
  const { joinRoom, prefillRoomId } = useGame()
  const playClick = usePlayClick()
  const [nickname, setNickname] = useState('')
  const [roomId, setRoomId] = useState(prefillRoomId || '')
  const [avatarId, setAvatarId] = useState(AVATARS[1].id)
  const [teamId, setTeamId] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    playClick()
    if (!nickname.trim() || !roomId.trim() || !teamId) return
    joinRoom({ roomId: roomId.trim().toUpperCase(), nickname: nickname.trim(), avatarId, teamId })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-xs uppercase tracking-wide text-cyber-muted">
        Room Code
        <input
          value={roomId}
          onChange={(event) => setRoomId(event.target.value.toUpperCase())}
          placeholder="SFG-7K2Q"
          className="rounded-md border border-white/10 bg-cyber-bg px-3 py-2 text-sm uppercase tracking-widest text-cyber-text outline-none focus:border-cyber-green"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs uppercase tracking-wide text-cyber-muted">
        Codename
        <input
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          maxLength={16}
          placeholder="Agent Vex"
          className="rounded-md border border-white/10 bg-cyber-bg px-3 py-2 text-sm text-cyber-text outline-none focus:border-cyber-green"
        />
      </label>

      <div className="flex flex-col gap-2 text-xs uppercase tracking-wide text-cyber-muted">
        Choose your avatar
        <AvatarPicker selectedId={avatarId} onSelect={setAvatarId} />
      </div>

      <div className="flex flex-col gap-2 text-xs uppercase tracking-wide text-cyber-muted">
        Choose your guardian team
        <TeamPicker selectedId={teamId} onSelect={setTeamId} />
      </div>

      <button
        type="submit"
        disabled={!nickname.trim() || !roomId.trim() || !teamId}
        className="mt-2 rounded-md bg-cyber-green py-2.5 text-sm font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110 disabled:opacity-40"
      >
        Deploy as Fighter
      </button>
    </form>
  )
}
