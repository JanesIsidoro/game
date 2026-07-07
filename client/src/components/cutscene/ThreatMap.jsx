import { motion } from 'framer-motion'
import { Crosshair } from 'lucide-react'

export default function ThreatMap({ country }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.4 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-4"
    >
      <div className="grid-overlay relative flex h-56 w-56 items-center justify-center rounded-full border border-cyber-red/40">
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="absolute inset-0 rounded-full border-2 border-cyber-red/60"
        />
        <Crosshair size={64} className="text-cyber-red" />
      </div>
      <p className="text-xs uppercase tracking-[0.3em] text-cyber-muted">Threat Detected</p>
      <h2 className="text-3xl font-bold text-cyber-red">{country?.name ?? 'Unknown Territory'}</h2>
    </motion.div>
  )
}
