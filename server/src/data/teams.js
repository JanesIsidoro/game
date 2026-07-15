export const TEAM_ROSTER = [
  { id: 'pango', name: 'Team Pango', color: '#00e5ff' },
  { id: 'matua', name: 'Team Matua', color: '#ff2657' },
  { id: 'mainfreigth', name: 'Team Mainfreight', color: '#39ff88' },
  { id: 'wraith', name: 'Team Wraith', color: '#7d8aa8' },
]

export function getTeam(teamId) {
  return TEAM_ROSTER.find((team) => team.id === teamId)
}

export function isValidTeamId(teamId) {
  return TEAM_ROSTER.some((team) => team.id === teamId)
}
