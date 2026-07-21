import { useEffect, useState } from 'react'
import { Rocket } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

const MAX_TOPICS = 5

function chipClass(selected) {
  return `rounded-md border px-3 py-1.5 text-[10px] uppercase tracking-wide transition ${
    selected
      ? 'neon-border-cyan border-cyber-cyan bg-cyber-panel-light text-cyber-cyan'
      : 'border-white/10 bg-cyber-panel text-cyber-muted hover:border-white/30'
  }`
}

export default function GeneralControls() {
  const { startMission, roomState, topicCatalog, providerCatalog, listTopics } = useGame()
  const playClick = usePlayClick()
  const [difficulty, setDifficulty] = useState('easy')
  const [topics, setTopics] = useState([])
  const [provider, setProvider] = useState(null)
  const connectedCount = roomState
    ? Object.values(roomState.players).filter((player) => player.connected).length
    : 0

  useEffect(() => {
    if (provider === null && providerCatalog?.length) {
      setProvider(providerCatalog[0].id)
    }
  }, [provider, providerCatalog])

  useEffect(() => {
    if (provider === null) return
    listTopics(provider)
    setTopics([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider])

  function toggleTopic(id) {
    playClick()
    setTopics((current) => {
      if (current.includes(id)) return current.filter((topicId) => topicId !== id)
      if (current.length >= MAX_TOPICS) return current
      return [...current, id]
    })
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <p className="text-[10px] uppercase tracking-widest text-cyber-muted">Trivia Source</p>
        {providerCatalog ? (
          <div className="flex gap-2">
            {providerCatalog.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  playClick()
                  setProvider(option.id)
                }}
                className={chipClass(provider === option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-cyber-muted">Loading sources…</p>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <p className="text-[10px] uppercase tracking-widest text-cyber-muted">Difficulty</p>
        <div className="flex gap-2">
          {DIFFICULTIES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                playClick()
                setDifficulty(option.id)
              }}
              className={chipClass(difficulty === option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <p className="text-[10px] uppercase tracking-widest text-cyber-muted">
          Topics (up to {MAX_TOPICS})
        </p>
        {topicCatalog ? (
          <div className="flex max-w-lg flex-wrap justify-center gap-2">
            {topicCatalog.map((topic) => {
              const selected = topics.includes(topic.id)
              const disabled = !selected && topics.length >= MAX_TOPICS
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => toggleTopic(topic.id)}
                  disabled={disabled}
                  className={`${chipClass(selected)} disabled:opacity-30`}
                >
                  {topic.name}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="text-xs text-cyber-muted">Loading topics…</p>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playClick()
            startMission({ difficulty, topics, provider })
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
    </div>
  )
}
