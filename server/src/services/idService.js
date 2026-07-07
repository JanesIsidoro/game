import { customAlphabet } from 'nanoid'

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous chars (0/O, 1/I)
const generateRoomSuffix = customAlphabet(ROOM_ALPHABET, 4)

export function generateRoomId() {
  return `SFG-${generateRoomSuffix()}`
}
