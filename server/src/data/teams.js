export const TEAM_ROSTER = [
  { id: 'sentinel', name: 'Team Sentinel', color: '#00e5ff' },
  { id: 'reaper', name: 'Team Reaper', color: '#ff2657' },
  { id: 'viper', name: 'Team Viper', color: '#39ff88' },
  { id: 'wraith', name: 'Team Wraith', color: '#7d8aa8' },
]

export const DEFAULT_TEAM_IDS = ['sentinel', 'reaper']

export function getTeam(teamId) {
  return TEAM_ROSTER.find((team) => team.id === teamId)
}

export function isValidTeamId(teamId) {
  return TEAM_ROSTER.some((team) => team.id === teamId)
}
