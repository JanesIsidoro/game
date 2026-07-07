import QRCode from 'qrcode'

export function buildJoinUrl(roomId) {
  return `${window.location.origin}/join/${roomId}`
}

export async function renderRoomQr(canvas, roomId) {
  if (!canvas || !roomId) return
  await QRCode.toCanvas(canvas, buildJoinUrl(roomId), {
    width: 220,
    margin: 1,
    color: {
      dark: '#e8ecf5',
      light: '#0000',
    },
  })
}
