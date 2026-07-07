import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { buildBriefing } from '../../data/copy'

export default function BriefingOverlay({ country }) {
  const fullText = buildBriefing(country)
  const [visibleChars, setVisibleChars] = useState(0)

  useEffect(() => {
    setVisibleChars(0)
    const interval = setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          clearInterval(interval)
          return prev
        }
        return prev + 2
      })
    }, 16)
    return () => clearInterval(interval)
  }, [fullText])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex max-w-lg flex-col items-center gap-3"
    >
      <p className="text-xs uppercase tracking-[0.3em] text-cyber-cyan">Mission Briefing</p>
      <p className="text-sm leading-relaxed text-cyber-text">
        {fullText.slice(0, visibleChars)}
        <span className="animate-pulse-glow">▍</span>
      </p>
    </motion.div>
  )
}
