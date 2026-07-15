import { LogOut } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'
import RoomQrCode from './RoomQrCode'
import PlayerRoster from './PlayerRoster'
import GeneralControls from './GeneralControls'

export default function LobbyScreen() {
  const { roomState, isHost, returnToLanding, reassignTeam } = useGame()
  const playClick = usePlayClick()
  if (!roomState) return null

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyber-muted">War Room</p>
          <h2 className="text-2xl font-bold tracking-widest text-cyber-cyan">{roomState.roomId}</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            playClick()
            returnToLanding()
          }}
          className="flex items-center gap-1 text-xs uppercase tracking-wide text-cyber-muted transition hover:text-cyber-red"
        >
          <LogOut size={14} /> Leave
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <RoomQrCode roomId={roomState.roomId} />
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-widest text-cyber-muted">Fighters Assembled</p>
          <PlayerRoster
            players={roomState.players}
            hostSocketId={roomState.hostSocketId}
            teams={roomState.teams}
            isHost={isHost}
            onReassign={reassignTeam}
          />
        </div>
      </div>

      {isHost ? (
        <div className="mt-4 flex justify-center border-t border-white/10 pt-6">
          <GeneralControls />
        </div>
      ) : (
        <p className="text-center text-xs uppercase tracking-widest text-cyber-muted">
          Waiting for the General to launch the mission...
        </p>
      )}
    </div>
  )
}
