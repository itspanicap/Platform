import { local as localStorage } from './storage.js'
import { t } from './i18n.js'
import { rate, synthesize } from './timbres.js'

export function sound(canvas) {
  const Context = window.AudioContext || window.webkitAudioContext
  let context,
    master,
    muted = localStorage.getItem('deck-muted') === 'true',
    enabled = true
  const button = document.querySelector('#mute')
  const samples = new Map(),
    voices = new Set()
  const cycles = {}
  function sample(name, variant) {
    const key = name + variant
    if (!samples.has(key)) {
      const data = synthesize(name, variant)
      const buffer = context.createBuffer(1, data.length, rate)
      buffer.copyToChannel(data, 0)
      samples.set(key, buffer)
    }
    return samples.get(key)
  }
  function prepare() {
    // Game footsteps, jump and treat SFX are disabled.
  }
  function unlock() {
    if (!Context || muted || !enabled) return
    if (!context) {
      try {
        context = new Context({ latencyHint: 'interactive' })
      } catch {
        return
      }
      prepare()
      master = context.createGain()
      master.gain.value = 0.76
      const limiter = context.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.knee.value = 9
      limiter.ratio.value = 5
      limiter.attack.value = 0.003
      limiter.release.value = 0.12
      master.connect(limiter).connect(context.destination)
    }
    if (context.state !== 'running') context.resume().catch(() => {})
  }
  function sync() {
    const on = enabled && !muted
    button.setAttribute('aria-pressed', String(!on))
    button.setAttribute(
      'aria-label',
      t(on ? 'Выключить звук' : 'Включить звук'),
    )
    button.disabled = !enabled
    if (!master) return
    master.gain.setTargetAtTime(on ? 0.76 : 0, context.currentTime, 0.012)
    if (!on)
      for (const voice of voices) {
        voice.stop(context.currentTime + 0.062)
      }
  }
  button.addEventListener('click', () => {
    muted = !muted
    localStorage.setItem('deck-muted', muted)
    unlock()
    sync()
  })
  canvas.addEventListener('pointerdown', unlock)
  canvas.addEventListener('pointerup', unlock)
  const gameShell = canvas.closest('#game')
  if (gameShell) gameShell.addEventListener('pointerdown', unlock, { passive: true })
  addEventListener('keydown', (e) => {
    if (
      canvas.closest('[hidden],[inert]') ||
      e.target.closest('input') ||
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    )
      return
    if (e.code === 'KeyM') {
      muted = !muted
      localStorage.setItem('deck-muted', muted)
      sync()
    }
    if (/^(Key[WASDM]|Arrow|Space)/.test(e.code)) unlock()
  })
  function play(name, volume, pitch = 1, pan = 0, variants = 1) {
    if (!context || !enabled || muted || voices.size >= 22) return
    cycles[name] = ((cycles[name] ?? -1) + 1) % variants
    const source = context.createBufferSource(),
      gain = context.createGain()
    source.buffer = sample(name, cycles[name])
    source.playbackRate.value = pitch
    gain.gain.value = volume
    source.connect(gain)
    if (pan && context.createStereoPanner) {
      const stereo = context.createStereoPanner()
      stereo.pan.value = Math.max(-0.82, Math.min(0.82, pan))
      gain.connect(stereo).connect(master)
    } else gain.connect(master)
    voices.add(source)
    source.onended = () => voices.delete(source)
    source.start()
  }
  const vary = () => 0.955 + 0.09 * Math.random()
  return {
    restorePreference() {
      muted = localStorage.getItem('deck-muted') === 'true'
      sync()
    },
    enable(value) {
      if (enabled === value) return
      enabled = value
      sync()
    },
    foot() {},
    jump() {},
    stopAll() {
      if (!context) return
      for (const voice of voices) {
        try {
          voice.stop(context.currentTime + 0.04)
        } catch {
          // Ignore already stopped voice.
        }
      }
    },
    huntCue(name) {
      unlock()
      play(name, .42)
    },
    impact() {},
    pickup() {},
    send() {},
    land() {},
  }
}
