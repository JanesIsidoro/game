export const GAME_MASTER_TAUNTS = [
  'You really think fifteen questions can stop me?',
  'Every second you hesitate, my virus spreads further.',
  'Sandfield Guardians. How... quaint.',
  'I have conquered nations with less resistance than this.',
  'Answer quickly, Guardians. The vaccine won’t compile itself.',
]

export function getRandomTaunt() {
  return GAME_MASTER_TAUNTS[Math.floor(Math.random() * GAME_MASTER_TAUNTS.length)]
}

export function buildBriefing(country) {
  if (!country) return ''
  return `${country.blurb} 15 intel questions stand between ${country.name} and total compromise. Move fast, Guardians.`
}

export const REVEAL_CODENAME = 'THE ARCHITECT'

export const REVEAL_DEBRIEF =
  'Thirty consecutive victories. Thirty countries saved. The firewall around the Game Master’s identity has finally' +
  ' cracked. Behind every taunt, every intrusion, every stolen headline — one operator. Command has decrypted the file.'
