import { platform } from './platform.js'

// Two closely spaced contacts of a soft keycap. Short filtered noise
// and a heavily damped body impulse, with no sustained musical note.
export function buttonSample(rate) {
  const data = new Float32Array(Math.ceil(rate * 0.065))
  let seed = 6823,
    fast = 0,
    slow = 0,
    body = 0,
    peak = 0
  const pole = (hz) => 1 - Math.exp((-2 * Math.PI * hz) / rate)
  const high = pole(2700),
    mid = pole(880),
    low = pole(190)
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const noise = seed / 2147483648 - 1
    fast += high * (noise - fast)
    slow += mid * (fast - slow)
    body += low * (slow - body)
    const contact = (time, decay) =>
      time < 0 ? 0 : (1 - Math.exp(-time / 0.00065)) * Math.exp(-time / decay)
    const snap = contact(t, 0.0038) + 0.38 * contact(t - 0.012, 0.004)
    const wood = contact(t, 0.009)
    data[i] =
      ((fast - slow) * 0.47 * snap +
        (slow - body) * wood +
        0.38 * wood * Math.sin(t * 2 * Math.PI * 238)) *
      Math.min(1, (data.length - 1 - i) / (0.004 * rate))
    peak = Math.max(peak, Math.abs(data[i]))
  }
  for (let i = 0; i < data.length; i++) data[i] *= 0.115 / peak
  return data
}
export function menuSounds() {
  let context,
    buffer,
    last = -1
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  document.addEventListener('click', (event) => {
    const button = event.target.closest(
      '#lobby button,#profile button,#tools button,#chat button',
    )
    if (
      !button ||
      !event.isTrusted ||
      localStorage.getItem('deck-ui-muted') === 'true' ||
      !platform().canPlayUI
    )
      return
    try {
      context ??= new Context({ latencyHint: 'interactive' })
    } catch {
      return
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
    const at = context.currentTime
    if (at - last < 0.055) return
    last = at
    if (!buffer) {
      const samples = buttonSample(context.sampleRate)
      buffer = context.createBuffer(1, samples.length, context.sampleRate)
      buffer.copyToChannel(samples, 0)
    }
    const tap = context.createBufferSource()
    tap.buffer = buffer
    tap.playbackRate.value = 0.97 + 0.06 * Math.random()
    tap.connect(context.destination)
    tap.start(at)
  })
}
