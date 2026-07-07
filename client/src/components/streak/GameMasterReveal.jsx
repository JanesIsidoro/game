import GameMasterSilhouette from '../cutscene/GameMasterSilhouette'
import { REVEAL_CODENAME, REVEAL_DEBRIEF } from '../../data/copy'

export default function GameMasterReveal({ bestStreak, totalSessionsPlayed }) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <span className="text-glitch text-xs uppercase tracking-[0.4em] text-cyber-green">
        Identity Compromised
      </span>
      <GameMasterSilhouette revealed identityLabel={REVEAL_CODENAME} />
      <p className="max-w-md text-sm text-cyber-muted">{REVEAL_DEBRIEF}</p>
      <div className="flex gap-6 text-xs uppercase tracking-widest text-cyber-muted">
        <span>
          Best Streak: <strong className="text-cyber-text">{bestStreak}</strong>
        </span>
        <span>
          Sessions Played: <strong className="text-cyber-text">{totalSessionsPlayed}</strong>
        </span>
      </div>
    </div>
  )
}
