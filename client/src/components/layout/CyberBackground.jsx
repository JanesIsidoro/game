export default function CyberBackground({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="grid-overlay pointer-events-none fixed inset-0 z-0" />
      <div className="scanline-overlay pointer-events-none fixed inset-0 z-0" />
      <div className="relative z-10 min-h-screen w-full">{children}</div>
    </div>
  )
}
