// plucked strings without any audio files: each one is synthesized with the Karplus-Strong algorithm (a burst of noise
// in a loop as long as one period, a little softer and duller on every pass). Nothing touches the browser's audio
// before the first playStrings(), so importing this is safe on a server

const PEAK = 0.24
// seconds the browser may take to start its audio; without a click or key press before it never does
const START_TIMEOUT = 500
// where the string is plucked, as a share of its length
const PLUCK_POSITION = 0.14
const FADE_OUT = 0.15

// one context for the whole page, browsers allow only a few
let context = null
let current = null

// reference: the frequency of A4
export const midiToFrequency = (midi, reference = 440) => reference * Math.pow(2, (midi - 69) / 12)

// the samples (-1 to 1) of one string ringing for a number of seconds
export const pluck = (frequency, sampleRate, seconds) => {
  const samples = new Float32Array(Math.ceil(sampleRate * seconds))
  const period = sampleRate / frequency
  // the loop is whole samples long; the averaging below adds half a sample, an allpass filter the rest, for a true pitch
  const size = Math.max(2, Math.floor(period - 0.6))
  const rest = period - 0.5 - size
  const allpass = (1 - rest) / (1 + rest)
  // low strings ring longer
  const ringing = Math.min(6, Math.max(1.5, 4 * Math.sqrt(165 / frequency)))
  const loss = Math.pow(0.001, 1 / (frequency * ringing))

  // the pluck: noise, softened as by a fingertip, without the overtones that have a node at the plucked place
  const noise = new Float32Array(size)
  let soft = 0
  noise.forEach((item, index) => {
    soft += 0.5 * (Math.random() * 2 - 1 - soft)
    noise[index] = soft
  })
  const shift = Math.max(1, Math.round(size * PLUCK_POSITION))
  const loop = noise.map((item, index) => item - noise[(index + size - shift) % size])

  let place = 0
  let last = 0
  let lastInput = 0
  let lastOutput = 0
  let peak = 0
  samples.forEach((item, index) => {
    const value = loop[place]
    const input = loss * 0.5 * (value + last)
    const output = allpass * input + lastInput - allpass * lastOutput
    last = value
    lastInput = input
    lastOutput = output
    loop[place] = output
    place = (place + 1) % size
    samples[index] = value
    peak = Math.max(peak, Math.abs(value))
  })

  // the same loudness for every string, and no click at the end
  const fade = Math.min(samples.length, Math.round(sampleRate * FADE_OUT))
  return samples.map((item, index) => item / (peak || 1) * Math.min(1, (samples.length - 1 - index) / fade))
}

// resolves to the running context, or null when there is none or the browser refuses to start it
const startContext = () => {
  const Context = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null
  if (!Context) {
    return Promise.resolve(null)
  }
  context = context || new Context()
  if (context.state === 'running') {
    return Promise.resolve(context)
  }
  // a refused resume() stays pending until the next click anywhere, which must not play the chord then
  return Promise.race([
    context.resume().catch(() => null),
    new Promise(resolve => setTimeout(resolve, START_TIMEOUT))
  ]).then(() => context.state === 'running' ? context : null)
}

// silences what is playing, quickly but without a click
const silence = sound => {
  if (sound.output) {
    sound.output.gain.setTargetAtTime(0, context.currentTime, 0.02)
    sound.sources.forEach(source => source.stop(context.currentTime + 0.15))
  }
  sound.stopped = true
  sound.end()
}

// plays strings one after the other, gap seconds apart, replacing what played before; with loop each is plucked again
// every so many seconds until stopped. Returns { started, ended, stop }: started resolves to false when the browser
// refused or it was stopped before, ended resolves once it is over, whatever the reason
export const playStrings = (frequencies, { gap = 0.03, loop = false, seconds = 3.5 } = {}) => {
  const sound = { output: null, sources: [], stopped: false, end: null }
  const ended = new Promise(resolve => {
    sound.end = resolve
  })
  const stop = () => {
    if (!sound.stopped) {
      silence(sound)
    }
  }
  if (current) {
    current.stop()
  }
  current = { stop }
  const started = startContext().then(audio => {
    if (!audio || sound.stopped) {
      sound.end()
      return false
    }
    sound.output = audio.createGain()
    sound.output.gain.value = PEAK
    sound.output.connect(audio.destination)
    const start = audio.currentTime + 0.03
    sound.sources = frequencies.map((frequency, index) => {
      const samples = pluck(frequency, audio.sampleRate, seconds)
      const buffer = audio.createBuffer(1, samples.length, audio.sampleRate)
      buffer.getChannelData(0).set(samples)
      const source = audio.createBufferSource()
      source.buffer = buffer
      source.loop = loop
      source.connect(sound.output)
      source.start(start + index * gap)
      return source
    })
    sound.sources[sound.sources.length - 1].onended = sound.end
    return true
  })
  return { started, ended, stop }
}
