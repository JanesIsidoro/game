import { useState } from 'react'
import { ShieldAlert, Trophy } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'
import CreateRoomForm from './CreateRoomForm'
import JoinRoomForm from './JoinRoomForm'

export default function LandingScreen() {
  const { prefillRoomId, error, clearError, openScores } = useGame()
  const playClick = usePlayClick()
  const [mode, setMode] = useState(prefillRoomId ? 'join' : 'create')

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-10 flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-2 text-cyber-red">
          <ShieldAlert size={28} className="animate-pulse-glow" />
          <span className="text-xs uppercase tracking-[0.3em]">Global Emergency Protocol</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-cyber-text sm:text-5xl">
          SANDFIELD <span className="text-cyber-cyan">GUARDIANS</span>
        </h1>
        <p className="max-w-md text-sm text-cyber-muted">
          The Game Master is deploying a tech virus, one country a day. Assemble your War Room and answer the
          call.
        </p>
      </div>

      <div className="w-full max-w-md rounded-xl border border-white/10 bg-cyber-panel/80 p-6 backdrop-blur">
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg bg-cyber-bg/60 p-1">
          <button
            type="button"
            onClick={() => {
              playClick()
              setMode('create')
            }}
            className={`rounded-md py-2 text-sm font-semibold uppercase tracking-wide transition ${
              mode === 'create' ? 'bg-cyber-cyan text-cyber-bg' : 'text-cyber-muted hover:text-cyber-text'
            }`}
          >
            Create War Room
          </button>
          <button
            type="button"
            onClick={() => {
              playClick()
              setMode('join')
            }}
            className={`rounded-md py-2 text-sm font-semibold uppercase tracking-wide transition ${
              mode === 'join' ? 'bg-cyber-green text-cyber-bg' : 'text-cyber-muted hover:text-cyber-text'
            }`}
          >
            Join Mission
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-cyber-red/50 bg-cyber-red/10 px-3 py-2 text-xs text-cyber-red">
            {error}
            <button
              type="button"
              onClick={() => {
                playClick()
                clearError()
              }}
              className="ml-2 underline"
            >
              dismiss
            </button>
          </div>
        )}

        {mode === 'create' ? <CreateRoomForm /> : <JoinRoomForm />}
      </div>

      <button
        type="button"
        onClick={() => {
          playClick()
          openScores()
        }}
        className="mt-6 flex items-center gap-2 text-xs uppercase tracking-widest text-cyber-muted transition hover:text-cyber-text"
      >
        <Trophy size={14} />
        View Global Scoreboard
      </button>
    </div>
  )
}
