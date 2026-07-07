import { useEffect, useRef } from 'react'
import { renderRoomQr, buildJoinUrl } from '../../services/qrService'

export default function RoomQrCode({ roomId }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    renderRoomQr(canvasRef.current, roomId)
  }, [roomId])

  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-cyber-cyan/30 bg-cyber-bg/60 p-4">
      <canvas ref={canvasRef} className="rounded-md" />
      <span className="break-all text-center text-[10px] uppercase tracking-widest text-cyber-muted">
        {buildJoinUrl(roomId)}
      </span>
    </div>
  )
}
