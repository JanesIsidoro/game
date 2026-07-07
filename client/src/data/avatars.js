// `icon` names map to lucide-react exports; resolved in AvatarPicker/avatar
// display components via a lookup table instead of dynamic imports.
export const AVATARS = [
  { id: 'shield', label: 'Aegis', icon: 'Shield', color: 'var(--color-cyber-cyan)' },
  { id: 'zap', label: 'Volt', icon: 'Zap', color: 'var(--color-cyber-green)' },
  { id: 'ghost', label: 'Ghost', icon: 'Ghost', color: 'var(--color-cyber-muted)' },
  { id: 'crosshair', label: 'Marksman', icon: 'Crosshair', color: 'var(--color-cyber-red)' },
  { id: 'radar', label: 'Radar', icon: 'Radar', color: 'var(--color-cyber-cyan)' },
  { id: 'skull', label: 'Reaper', icon: 'Skull', color: 'var(--color-cyber-red)' },
  { id: 'eye', label: 'Watcher', icon: 'Eye', color: 'var(--color-cyber-green)' },
  { id: 'fingerprint', label: 'Ghostprint', icon: 'Fingerprint', color: 'var(--color-cyber-muted)' },
]

export function getAvatar(avatarId) {
  return AVATARS.find((avatar) => avatar.id === avatarId) ?? AVATARS[0]
}
