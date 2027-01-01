// reading a chord as it is usually written, without drawing anything: frets and fingers from shorthand or arrays (low
// string first), the barres that follow from the fingers, and the part of the neck to show

import { noteName, openPitches } from '../../utils/tuning.js'

const MUTED = 'x'

// 'x32010', 'x 10 12 12 11 10', 'x-10-12-12-11-10' or an array
const toList = value => {
  if (Array.isArray(value)) {
    return value
  }
  const text = String(value === undefined || value === null ? '' : value).trim()
  return /[\s,]/.test(text) ? text.split(/[\s,]+/) : Array.from(text)
}

// a number per string (0 is open), or 'x' for a muted one and for anything that is no fret
export const parseFrets = value => {
  // dashes between frets separate them, others are muted strings ('--0232')
  const isDashed = typeof value === 'string' && /^\s*[\dx]+(-[\dx]+)+\s*$/i.test(value)
  return toList(isDashed ? value.replace(/-/g, ' ') : value).map(item => /^\d+$/.test(String(item).trim()) ? parseInt(item, 10) : MUTED)
}

// a text per string, null without a finger ('-', '0', 'x')
export const parseFingers = value => toList(value).map(item => {
  const text = String(item === undefined || item === null ? '' : item).trim()
  return /^[-0x_.]?$/i.test(text) ? null : text
})

// what sounds, from the lowest string: { string (as guitarists count), fret, midi, note: 'C3' }
export const soundingNotes = (frets, tuning) => {
  const pitches = openPitches(tuning, frets.length)
  return frets
    .map((fret, index) => ({ string: frets.length - index, fret, midi: fret === MUTED || pitches[index] === null ? null : pitches[index] + fret }))
    .filter(({ midi }) => midi !== null)
    .map(item => ({ ...item, note: noteName(item.midi) }))
}

const byFret = frets => frets.map((fret, index) => ({ fret, index })).filter(({ fret }) => fret !== MUTED && fret > 0)

// the barres as { fret, start, end, finger }, start and end being places in frets (start <= end). Given ones name their
// strings as guitarists do, from count (the lowest) to 1; without any, one finger on several strings of a fret is a
// barre, unless a string between them sounds open or lower
export const findBarres = (frets, fingers, given) => {
  const count = frets.length
  if (Array.isArray(given)) {
    return given.map(({ fret, from = count, to = 1 }) => {
      const [start, end] = [count - from, count - to].map(index => Math.min(Math.max(index, 0), count - 1)).sort((a, b) => a - b)
      const finger = fingers.find((item, index) => item && index >= start && index <= end && frets[index] === fret) || null
      return { fret, start, end, finger }
    }).filter(({ fret, start, end }) => fret > 0 && end > start)
  }
  const groups = {}
  byFret(frets).forEach(({ fret, index }) => {
    if (fingers[index]) {
      const key = `${fret}:${fingers[index]}`
      groups[key] = groups[key] || { fret, start: index, finger: fingers[index] }
      groups[key].end = index
    }
  })
  return Object.values(groups).filter(({ fret, start, end }) => {
    return end > start && frets.slice(start, end + 1).every(item => item === MUTED || item >= fret)
  })
}

// the first fret shown and the number of frets: from the nut when the chord fits there, else from its lowest fret
export const findWindow = (frets, barres, fretCount, startFret) => {
  const used = [...byFret(frets).map(({ fret }) => fret), ...barres.map(({ fret }) => fret)]
  const least = Math.max(1, parseInt(fretCount, 10) || 1)
  const lowest = used.length ? Math.min(...used) : 1
  const highest = used.length ? Math.max(...used) : 1
  // a start above the chord's lowest fret would leave notes out
  const wanted = startFret > 0 ? Math.min(startFret, used.length ? lowest : startFret) : (highest <= least ? 1 : lowest)
  return { start: wanted, rows: Math.max(least, highest - wanted + 1) }
}
