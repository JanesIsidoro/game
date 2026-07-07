import { useQuestionTimer } from '../../hooks/useQuestionTimer'

const QUESTION_DURATION_MS = 15000

export default function QuestionTimer({ deadline }) {
  const msRemaining = useQuestionTimer(deadline)
  const seconds = Math.ceil(msRemaining / 1000)
  const pct = Math.max(0, Math.min(100, (msRemaining / QUESTION_DURATION_MS) * 100))
  const critical = seconds <= 5

  return (
    <div className="flex flex-col gap-1">
      <div className="h-2 w-full overflow-hidden rounded-full bg-cyber-panel-light">
        <div
          className={`h-full rounded-full transition-[width] duration-150 ${
            critical ? 'bg-cyber-red' : 'bg-cyber-cyan'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`self-end text-xs font-bold ${critical ? 'text-cyber-red' : 'text-cyber-cyan'}`}>
        {seconds}s
      </span>
    </div>
  )
}
