import { Rocket } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'

export default function GeneralControls() {
  const { startMission, roomState } = useGame()
  const playClick = usePlayClick()
  const connectedCount = roomState
    ? Object.values(roomState.players).filter((player) => player.connected).length
    : 0

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => {
          playClick()
          startMission()
        }}
        disabled={connectedCount < 1}
        className="neon-border-red flex items-center gap-2 rounded-md bg-cyber-red px-6 py-3 text-sm font-bold uppercase tracking-wide text-cyber-bg transition hover:brightness-110 disabled:opacity-40"
      >
        <Rocket size={18} />
        Start Operation
      </button>
      <span className="text-[10px] uppercase tracking-widest text-cyber-muted">
        Only the General can launch the mission
      </span>
    </div>
  )
}
