export const TEAM_ROSTER = [
  { id: 'pago', name: 'Team Pango', color: '#00e5ff' },
  { id: 'matua', name: 'Team Matua', color: '#ff2657' },
  { id: 'mainfreigth', name: 'Team Mainfreigth', color: '#39ff88' },
  { id: 'wraith', name: 'Team Wraith', color: '#7d8aa8' },
]

export function getTeam(teamId) {
  return TEAM_ROSTER.find((team) => team.id === teamId) ?? TEAM_ROSTER[0]
}
