export const TEAM_ROSTER = [
  { id: 'sentinel', name: 'Team Sentinel', color: 'var(--color-cyber-cyan)' },
  { id: 'reaper', name: 'Team Reaper', color: 'var(--color-cyber-red)' },
  { id: 'viper', name: 'Team Viper', color: 'var(--color-cyber-green)' },
  { id: 'wraith', name: 'Team Wraith', color: 'var(--color-cyber-muted)' },
]

export const DEFAULT_TEAM_IDS = ['sentinel', 'reaper']

export function getTeam(teamId) {
  return TEAM_ROSTER.find((team) => team.id === teamId) ?? TEAM_ROSTER[0]
}
