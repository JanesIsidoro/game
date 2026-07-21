// All sound effects are synthesized at runtime via the Web Audio API — no
// binary assets, no extra dependencies. Every synth function is a safe no-op
// until the AudioContext has been created/resumed by a real user gesture
// (browser autoplay policy).

let ctx = null
let masterGain = null

export function getAudioContext() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.25
    masterGain.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') {
    ctx.resume()
  }
  return ctx
}

function tone({ freq, endFreq, duration, type = 'sine', gain = 0.3, delay = 0 }) {
  if (!ctx) return

  const startTime = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const env = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, startTime)
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration)
  }

  env.gain.setValueAtTime(0, startTime)
  env.gain.linearRampToValueAtTime(gain, startTime + 0.01)
  env.gain.exponentialRampToValueAtTime(0.001, startTime + duration)

  osc.connect(env)
  env.connect(masterGain)

  osc.start(startTime)
  osc.stop(startTime + duration + 0.02)
  osc.onended = () => {
    osc.disconnect()
    env.disconnect()
  }
}

export function playClick() {
  tone({ freq: 720, endFreq: 420, duration: 0.06, type: 'square', gain: 0.2 })
}

export function playTransmissionBeep() {
  tone({ freq: 880, duration: 0.09, type: 'sine', gain: 0.25 })
  tone({ freq: 1320, duration: 0.12, type: 'sine', gain: 0.22, delay: 0.12 })
}

export function playMapBlip() {
  tone({ freq: 440, endFreq: 1100, duration: 0.35, type: 'sine', gain: 0.2 })
}

export function playSilhouetteTone() {
  tone({ freq: 110, endFreq: 70, duration: 0.5, type: 'sawtooth', gain: 0.22 })
}

export function playBriefingTone() {
  tone({ freq: 660, endFreq: 990, duration: 0.15, type: 'triangle', gain: 0.22 })
}

export function playVictoryFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    tone({ freq, duration: 0.28, type: 'triangle', gain: 0.28, delay: i * 0.14 })
  })
  tone({ freq: 1046.5, duration: 0.6, type: 'triangle', gain: 0.22, delay: notes.length * 0.14 })
}

export function startAmbientLoop() {
  if (!ctx) return null

  const now = ctx.currentTime
  const ambientGain = ctx.createGain()
  ambientGain.gain.setValueAtTime(0, now)
  ambientGain.gain.linearRampToValueAtTime(0.06, now + 0.4)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 300
  filter.connect(ambientGain)
  ambientGain.connect(masterGain)

  const oscillators = [55, 58.5].map((freq) => {
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = freq
    osc.connect(filter)
    osc.start(now)
    return osc
  })

  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.value = 0.2
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.03
  lfo.connect(lfoGain)
  lfoGain.connect(ambientGain.gain)
  lfo.start(now)

  return { oscillators, lfo, ambientGain, filter, stopped: false }
}

export function stopAmbientLoop(handle) {
  if (!ctx || !handle || handle.stopped) return
  handle.stopped = true

  const now = ctx.currentTime
  handle.ambientGain.gain.cancelScheduledValues(now)
  handle.ambientGain.gain.setValueAtTime(handle.ambientGain.gain.value, now)
  handle.ambientGain.gain.linearRampToValueAtTime(0, now + 0.2)

  const stopTime = now + 0.22
  ;[...handle.oscillators, handle.lfo].forEach((osc) => {
    osc.stop(stopTime)
    osc.onended = () => osc.disconnect()
  })
  setTimeout(() => {
    handle.ambientGain.disconnect()
    handle.filter.disconnect()
  }, 250)
}
