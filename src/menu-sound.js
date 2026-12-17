import { platform } from './platform.js'

// A rounded two-partial pluck with a short downward glide. Fade both
// ends of the waveform so rapid tapping doesn't produce sharp clicks.
export function menuSounds() {
  let context,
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
    const pitch = button.matches('#cancel,#skip,#stay,#back,#chatClose')
      ? 370
      : 440
    for (const [ratio, volume] of [
      [1, 0.054],
      [1.5, 0.016],
    ]) {
      const osc = context.createOscillator(),
        envelope = context.createGain()
      osc.frequency.setValueAtTime(pitch * ratio * 1.16, at)
      osc.frequency.exponentialRampToValueAtTime(pitch * ratio, at + 0.065)
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(volume, at + 0.009)
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.143)
      osc.connect(envelope).connect(context.destination)
      osc.start(at)
      osc.stop(at + 0.15)
    }
  })
}
