import { Check, X } from 'lucide-react'
import { usePlayClick } from '../../hooks/useSound'

export default function AnswerButton({ label, index, selected, disabled, revealState, count, total, onSelect }) {
  const playClick = usePlayClick()
  let classes = 'border-white/10 bg-cyber-panel hover:border-cyber-cyan/50'
  if (revealState === 'correct') classes = 'neon-border-green border-cyber-green bg-cyber-green/10'
  else if (revealState === 'incorrect') classes = 'neon-border-red border-cyber-red bg-cyber-red/10'
  else if (selected) classes = 'neon-border-cyan border-cyber-cyan bg-cyber-panel-light'

  let barColor = 'bg-cyber-cyan/15'
  if (revealState === 'correct') barColor = 'bg-cyber-green/20'
  else if (revealState === 'incorrect') barColor = 'bg-cyber-red/20'

  const pct = count != null && total ? (count / total) * 100 : 0

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        playClick()
        onSelect(index)
      }}
      className={`relative flex items-center justify-between gap-2 overflow-hidden rounded-lg border px-4 py-3 text-left text-sm transition disabled:cursor-not-allowed ${classes}`}
    >
      {count != null && (
        <span
          className={`absolute inset-y-0 left-0 transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      )}
      <span className="relative z-10">{label}</span>
      <span className="relative z-10 flex items-center gap-1.5">
        {count != null && <span className="text-xs font-semibold text-cyber-muted">{count}</span>}
        {revealState === 'correct' && <Check size={16} className="text-cyber-green" />}
        {revealState === 'incorrect' && <X size={16} className="text-cyber-red" />}
      </span>
    </button>
  )
}
