// Short, band-limited recordings generated locally. Frequency and decay values
// are in Hz and seconds. Each strike combines a transient with damped modes.
export const rate = 32000
const tau = 2 * Math.PI
const { sin, exp } = Math
export const lengths = {
  step: 0.225,
  grass: 0.29,
  splash: 0.55,
  jump: 0.19,
  wood: 0.49,
  pickup: 0.84,
  land: 0.31,
  send: 0.43,
  chime: 1.21,
  shout: 0.64,
}
export function synthesize(name, variant = 0) {
  const data = new Float32Array(Math.ceil(lengths[name] * rate))
  let seed = (variant + 13) * 6151 + data.length
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function mode(start, hz, amp, decay, bend = 0, attack = 0.002) {
    const first = Math.round(start * rate),
      last = Math.min(data.length, first + Math.ceil(decay * 6.4 * rate))
    const drift = hz * tau * 0.022 * bend
    let e = amp,
      a = 1,
      f = 1
    const de = exp(-1 / (rate * decay)),
      da = exp(-1 / (rate * attack)),
      df = exp(-1 / (rate * 0.022))
    for (let i = first; i < last; i++) {
      data[i] += e * (1 - a) * sin(((i - first) * tau * hz) / rate + drift * (1 - f))
      e *= de
      a *= da
      f *= df
    }
  }
  // Smoothed noise difference with separate attack and decay for the heel,
  // trailing sole, paper, and the fine spray after a water impact.
  function noise(start, low, high, amp, attack, decay) {
    const first = Math.round(start * rate),
      last = Math.min(data.length, first + Math.ceil(decay * 6.4 * rate))
    const lo = 1 - exp((-tau * low) / rate),
      hi = 1 - exp((-tau * high) / rate)
    const de = exp(-1 / (rate * decay)),
      da = exp(-1 / (rate * attack))
    let l = 0,
      h = 0,
      e = amp,
      a = 1
    for (let i = first; i < last; i++) {
      const n = random() * 2 - 1
      l += lo * (n - l)
      h += hi * (n - h)
      data[i] += (h - l) * e * (1 - a)
      e *= de
      a *= da
    }
  }
  function bell(at, hz, volume, tail) {
    // Soft mallet, slightly detuned pair, bell overtones and a woody strike.
    noise(at, 640, 4800, 0.235 * volume, 0.001, 0.009)
    mode(at, hz * 0.5, 0.14 * volume, 0.074, 0.023)
    mode(at, hz, 0.52 * volume, tail, 0.012, 0.003)
    mode(at + 0.001, hz * 1.004, 0.21 * volume, tail * 0.88, 0.01, 0.004)
    mode(at, hz * 2.008, 0.138 * volume, tail * 0.54, 0.004)
    mode(at + 0.002, hz * 3.014, 0.092 * volume, tail * 0.38)
    mode(at, hz * 4.19, 0.083 * volume, 0.032)
    mode(at, hz * 6.24, 0.042 * volume, 0.022)
  }
  const pitch = 0.943 + random() * 0.12
  if (name === 'step' || name === 'grass') {
    const turf = name === 'grass'
    mode(0, (turf ? 92 : 104) * pitch, 0.58, 0.032, 0.52, 0.005)
    mode(0.004, (turf ? 168 : 192) * pitch, 0.24, 0.024, 0.18, 0.005)
    noise(0, 70, turf ? 420 : 480, 0.34, 0.006, 0.026)
    const toe = 0.036 + random() * 0.014
    mode(toe, (turf ? 128 : 142) * pitch, 0.22, 0.022, 0.28, 0.006)
    noise(toe, 120, turf ? 680 : 760, 0.18, 0.009, 0.024)
    if (turf) {
      for (let i = 0; i < 6; i++)
        noise(
          0.008 + random() * 0.08,
          380,
          980 + random() * 620,
          0.045,
          0.007,
          0.018,
        )
    } else {
      noise(toe + 0.004, 420, 1200, 0.05, 0.008, 0.018)
    }
  }
  if (name === 'jump') {
    // Clean, consistent upward pitch-swept hop with a soft airy push-off.
    const fStart = 215
    const fEnd = 540
    let phase = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      const u = Math.min(1, t / 0.145)
      // Fast ease-out frequency glide for a classic bouncy cartoon hop
      const glide = 1 - (1 - u) * (1 - u) * (1 - u)
      const hz = fStart * (fEnd / fStart) ** glide
      phase += (tau * hz) / rate
      const attack = 1 - exp(-t / 0.0055)
      const env = attack * exp(-t / 0.056)
      const harmEnv = attack * exp(-t / 0.032)
      data[i] += 0.72 * env * sin(phase) + 0.16 * harmEnv * sin(phase * 2)
    }
    // Gentle soft air push right at takeoff
    noise(0, 260, 1050, 0.12, 0.006, 0.028)
  }
  if (name === 'splash') {
    mode(0, 95, 0.35, 0.055, 0.68)
    noise(0.001, 110, 1250, 1.2, 0.006, 0.052)
    noise(0.016, 1400, 6900, 0.36, 0.017, 0.071)
    for (let i = 0; i < 44; i++) {
      const time = 0.015 + random() ** 1.65 * 0.31
      const freq = 310 + random() ** 2 * 2320
      mode(
        time,
        freq,
        (0.04 + random() * 0.112) * (1 - time * 2.1),
        0.009 + random() * 0.027,
        -0.43 - random() * 0.29,
        0.003,
      )
      noise(time, 820, 5400, 0.085, 0.001, 0.009)
    }
  }
  if (name === 'wood' || name === 'land') {
    const crate = name === 'wood'
    const fundamental = (crate ? 124 : 178) * pitch
    const body = [1, 1.58, 2.47, 3.82, 5.8, 8.23, 12.76, 19.37]
    body.forEach((r, i) =>
      mode(
        0,
        r * fundamental,
        0.52 / (1 + i * 0.53),
        (0.065 - i * 0.006) * (crate ? 1 : 0.55),
        i === 0 ? 0.18 : 0.008,
        0.0009,
      ),
    )
    noise(0, 150, 1250, 0.88, 0.0008, 0.026)
    noise(0.001, 1350, 6900, crate ? 0.4 : 0.26, 0.001, 0.012)
    if (crate) {
      const delay = 0.018 + random() * 0.017
      noise(delay, 120, 1900, 0.48, 0.001, 0.026)
      mode(delay, fundamental * 2.23, 0.21, 0.039, 0.016)
      mode(delay, 843 * pitch, 0.112, 0.027)
      mode(0.002, 79 * pitch, 0.315, 0.053, 0.21)
    } else noise(0.015, 790, 6300, 0.224, 0.012, 0.045)
  }
  if (name === 'send') {
    for (let i = 0; i < 10; i++) noise(0.017 * i, 200 + i * 125, 1050 + i * 432, 0.224, 0.019, 0.032)
    noise(0.104, 130, 660, 0.82, 0.024, 0.047)
  }
  if (name === 'pickup') {
    noise(0, 720, 4100, 0.235, 0.008, 0.042)
    mode(0, 350, 0.212, 0.046, -0.49, 0.003)
    bell(0.019, 659.255, 0.68, 0.135)
    bell(0.071, 987.767, 0.39, 0.116)
  }
  if (name === 'shout') {
    // A sliding voiced call with two moving vowel resonances.
    let phase = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      const pitch = 365 + 195 * sin(Math.PI * Math.min(1,t / .54)) - 130*t + 9*sin(87*t)
      phase += tau * pitch / rate
      const envelope = Math.min(1,t/.035) * Math.max(0,Math.min(1,(.55-t)/.16))
      for (let h = 1; h <= 8; h++) {
        const f = h*pitch
        const vowel = exp(-(((f-850+650*t)/270)**2)) + .65*exp(-(((f-1500-1150*t)/340)**2))
        data[i] += envelope * (.24/h + vowel) * sin(h*phase)
      }
    }
    noise(0, 1200, 5800, .16, .012, .05)
  }
  if (name === 'chime') {
    for (const [i, f] of [523.251, 659.255, 783.991, 1046.502].entries())
      bell(0.083 * i, f, [0.56, 0.49, 0.51, 0.63][i], 0.192)
    bell(0.275, 1567.982, 0.214, 0.171)
    noise(0.089, 1700, 7200, 0.047, 0.079, 0.145)
  }
  // A very short diffusion tail gives each impact a sense of space.
  if (name !== 'jump') {
    for (const [ms, gain] of [
      [17.4, 0.092],
      [27.3, 0.071],
      [43.7, 0.058],
      [61.1, 0.042],
    ]) {
      const lag = Math.floor((ms * rate) / 1000)
      for (let i = data.length - 1; i >= lag; i--) data[i] += gain * data[i - lag]
    }
  }
  let peak = 0.001
  for (const sample of data) peak = Math.max(peak, Math.abs(sample))
  for (let i = 0; i < data.length; i++) {
    const tail = Math.min(1, (data.length - 1 - i) / (0.033 * rate))
    data[i] = Math.tanh((data[i] * 1.22) / peak) * tail * tail * (3 - 2 * tail)
  }
  return data
}
