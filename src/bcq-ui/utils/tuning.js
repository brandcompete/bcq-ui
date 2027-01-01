// the tunings of guitars and other string instruments: note names, octaves and pitches (midi numbers, 69 is A4)

export const splitTuning = value => Array.isArray(value) ? value.map(String) : String(value || '').match(/[A-Ga-g][#b♯♭]?\d?/g) || []

// the names to show, without octaves: 'EADGBE', 'DADF#AD', 'E♭ A♭ D♭', 'G4 C4 E4 A4' or an array
export const parseTuning = value => splitTuning(value).map(note => note.replace(/\d+$/, ''))

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// tunings whose octaves don't follow from the number of strings: ukuleles, banjos and 12-string
// guitars with a high first string, basses
const KNOWN_TUNINGS = {
  GCEA: 'G4C4E4A4',
  'ADF#B': 'A4D4F#4B4',
  GDGBD: 'G4D3G3B3D4',
  EADG: 'E1A1D2G2',
  DADG: 'D1A1D2G2',
  BEADG: 'B0E1A1D2G2',
  EEAADDGGBBEE: 'E3E2A3A2D4D3G4G3B3B3E4E4'
}

// what sounds without a tuning, by the number of strings: ukulele, banjo and guitars
const DEFAULT_TUNINGS = {
  4: KNOWN_TUNINGS.GCEA,
  5: KNOWN_TUNINGS.GDGBD,
  6: 'E2A2D3G3B3E4',
  7: 'B1E2A2D3G3B3E4',
  8: 'F#1B1E2A2D3G3B3E4',
  9: 'C#1F#1B1E2A2D3G3B3E4',
  12: KNOWN_TUNINGS.EEAADDGGBBEE
}

// about where the lowest string of an instrument is, by the number of strings (midi numbers), else a guitar's
const LOWEST = { 4: 53, 5: 48, 7: 35, 8: 30, 9: 25, 12: 52 }
const GUITAR_LOWEST = 40

// 'C4' -> 60, 'C3' -> 48; a note without an octave is the next one above the string before, the first one the closest
// to lowest; null for what is no note
const toPitch = (note, previous, lowest) => {
  const [match, letter, sign, octave] = /^\s*([A-Ga-g])([#b♯♭]?)(\d*)\s*$/.exec(note) || []
  if (!match) {
    return null
  }
  const tone = SEMITONES[letter.toUpperCase()] + (/[#♯]/.test(sign) ? 1 : 0) - (/[b♭]/.test(sign) ? 1 : 0)
  if (octave) {
    return tone + (parseInt(octave, 10) + 1) * 12
  }
  const above = previous === null ? lowest - 6 : previous
  return above + 1 + (((tone - above - 1) % 12) + 12) % 12
}

// the open strings' pitches as midi numbers, null for a string that can't be told
export const openPitches = (tuning, count) => {
  const given = splitTuning(tuning)
  const known = KNOWN_TUNINGS[given.join('').toUpperCase()]
  const notes = given.length ? (known ? splitTuning(known) : given) : splitTuning(DEFAULT_TUNINGS[count])
  let previous = null
  return Array.from({ length: count }, (item, index) => {
    // other instruments without a tuning: in fourths
    const pitch = notes.length
      ? toPitch(notes[index] || '', previous, LOWEST[count] || GUITAR_LOWEST)
      : GUITAR_LOWEST + index * 5
    previous = pitch === null ? previous : pitch
    return pitch
  })
}

// 48 -> 'C3'
export const noteName = midi => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`

// semitones from the standard tuning of a guitar with as many strings, null for other instruments
export const fromStandard = (midi, index, count) => {
  return count >= 6 && DEFAULT_TUNINGS[count] && midi !== null ? midi - openPitches('', count)[index] : null
}
