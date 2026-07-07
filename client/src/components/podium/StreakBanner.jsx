import { Flame } from 'lucide-react'

export default function StreakBanner({ record }) {
  const progress = Math.min(record.currentStreak, 30)
  const pct = (progress / 30) * 100

  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-lg border border-cyber-red/30 bg-cyber-panel/70 p-4">
      <div className="flex items-center justify-between text-xs uppercase tracking-widest text-cyber-muted">
        <span className="flex items-center gap-1 text-cyber-red">
          <Flame size={14} /> Win Streak
        </span>
        <span>{progress} / 30</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-cyber-bg">
        <div className="h-full rounded-full bg-cyber-red transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] text-cyber-muted">Best streak: {record.bestStreak}</span>
    </div>
  )
}
