import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Skull } from 'lucide-react'
import { getRandomTaunt } from '../../data/copy'

export default function GameMasterSilhouette({ revealed = false, identityLabel }) {
  const taunt = useMemo(() => getRandomTaunt(), [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-4"
    >
      <div
        className={`flex h-40 w-40 items-center justify-center rounded-full border ${
          revealed
            ? 'neon-border-green border-cyber-green bg-cyber-green/10'
            : 'neon-border-red border-cyber-red bg-black'
        }`}
      >
        <Skull size={72} className={revealed ? 'text-cyber-green' : 'text-cyber-red'} />
      </div>
      {revealed ? (
        <h3 className="text-2xl font-bold uppercase tracking-widest text-cyber-green">{identityLabel}</h3>
      ) : (
        <p className="text-glitch max-w-sm text-sm text-cyber-red">&ldquo;{taunt}&rdquo;</p>
      )}
    </motion.div>
  )
}
