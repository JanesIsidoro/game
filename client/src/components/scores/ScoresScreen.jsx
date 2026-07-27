import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Trophy } from 'lucide-react'
import * as Icons from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { usePlayClick } from '../../hooks/useSound'
import { fetchScoreboard } from '../../services/api'
import { formatDisplayDate, shiftDateStr, todayDateStr } from '../../services/dateUtils'
import { getAvatar } from '../../data/avatars'

export default function ScoresScreen() {
  const { closeScores } = useGame()
  const playClick = usePlayClick()
  const [selectedDate, setSelectedDate] = useState(() => todayDateStr())
  const [scoreboard, setScoreboard] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setScoreboard(null)
    setError(null)
    fetchScoreboard(selectedDate)
      .then((data) => {
        if (!cancelled) setScoreboard(data)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load the scoreboard. Try again later.')
      })
    return () => {
      cancelled = true
    }
  }, [selectedDate])

  const loading = !scoreboard && !error

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-4 py-12">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            playClick()
            closeScores()
          }}
          className="flex items-center gap-1 text-xs uppercase tracking-widest text-cyber-muted transition hover:text-cyber-text"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <Trophy size={28} className="text-cyber-green" />
        <h1 className="text-3xl font-bold">Daily Scoreboard</h1>
        <p className="max-w-md text-sm text-cyber-muted">Best single-mission scores for the day.</p>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            playClick()
            setSelectedDate((date) => shiftDateStr(date, -1))
          }}
          className="rounded-md border border-white/10 p-1.5 text-cyber-muted transition hover:border-cyber-cyan/50 hover:text-cyber-text disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="w-32 text-center text-sm font-semibold uppercase tracking-wide text-cyber-text">
          {formatDisplayDate(selectedDate)}
        </span>

        <button
          type="button"
          disabled={loading || selectedDate === todayDateStr()}
          onClick={() => {
            playClick()
            setSelectedDate((date) => shiftDateStr(date, 1))
          }}
          className="rounded-md border border-white/10 p-1.5 text-cyber-muted transition hover:border-cyber-cyan/50 hover:text-cyber-text disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-cyber-red/50 bg-cyber-red/10 px-3 py-2 text-center text-xs text-cyber-red">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-center text-sm uppercase tracking-widest text-cyber-muted">Loading scoreboard...</p>
      )}

      {scoreboard && (
        <>
          <LeaderboardCard title="Team Standings">
            {scoreboard.teams.length === 0 && <EmptyRow />}
            {scoreboard.teams.map((team, index) => (
              <Row
                key={team.teamId}
                rank={index + 1}
                label={team.teamName}
                score={team.bestScore}
                detail={`${team.wins} won · ${team.sessionsPlayed} played`}
              />
            ))}
          </LeaderboardCard>

          <LeaderboardCard title="Guardian Standings">
            {scoreboard.players.length === 0 && <EmptyRow />}
            {scoreboard.players.map((player, index) => {
              const avatar = getAvatar(player.avatarId)
              const Icon = Icons[avatar.icon] ?? Icons.Shield
              return (
                <Row
                  key={player.nickname}
                  rank={index + 1}
                  icon={Icon}
                  label={player.nickname}
                  score={player.bestScore}
                  detail={`${player.sessionsPlayed} played`}
                />
              )
            })}
          </LeaderboardCard>
        </>
      )}
    </div>
  )
}

function LeaderboardCard({ title, children }) {
  return (
    <div className="rounded-xl border border-white/10 bg-cyber-panel/80 p-4 backdrop-blur">
      <p className="mb-3 text-xs uppercase tracking-widest text-cyber-muted">{title}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}

function Row({ rank, label, score, detail, icon: Icon }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-white/5 bg-cyber-bg/40 px-3 py-2">
      <div className="flex items-center gap-3">
        <span className="w-5 text-sm font-bold text-cyber-muted">#{rank}</span>
        {Icon && <Icon size={18} className="text-cyber-cyan" />}
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-cyber-text">{label}</span>
          <span className="text-[10px] text-cyber-muted">{detail}</span>
        </div>
      </div>
      <span className="text-sm font-bold text-cyber-green">{score}</span>
    </div>
  )
}

function EmptyRow() {
  return <p className="text-center text-xs text-cyber-muted">No missions completed on this day.</p>
}
