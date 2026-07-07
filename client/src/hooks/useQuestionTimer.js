import { useEffect, useState } from 'react'

// Renders a countdown from a server-issued epoch-ms deadline, so every
// client's timer stays aligned regardless of network latency or render jitter.
export function useQuestionTimer(deadline) {
  const [msRemaining, setMsRemaining] = useState(() => (deadline ? Math.max(0, deadline - Date.now()) : 0))

  useEffect(() => {
    if (!deadline) {
      setMsRemaining(0)
      return undefined
    }

    setMsRemaining(Math.max(0, deadline - Date.now()))
    const interval = setInterval(() => {
      setMsRemaining(Math.max(0, deadline - Date.now()))
    }, 100)

    return () => clearInterval(interval)
  }, [deadline])

  return msRemaining
}
