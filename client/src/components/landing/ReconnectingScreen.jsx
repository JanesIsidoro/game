export default function ReconnectingScreen() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-glitch text-xs uppercase tracking-[0.4em] text-cyber-red">
          Restoring Uplink...
        </span>
        <div className="h-px w-40 animate-pulse-glow bg-cyber-red" />
      </div>
    </div>
  )
}
