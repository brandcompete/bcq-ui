// the built-in tunings, the lowest string first, with octaves; offsets: false for other instruments with as many
// strings as a guitar, where the distance from its standard tuning says nothing
export const PRESETS = [
  { value: 'standard', label: 'Standard', tuning: 'E2 A2 D3 G3 B3 E4' },
  { value: 'half-step-down', label: 'Half step down (E♭)', tuning: 'Eb2 Ab2 Db3 Gb3 Bb3 Eb4' },
  { value: 'whole-step-down', label: 'Whole step down (D)', tuning: 'D2 G2 C3 F3 A3 D4' },
  { value: 'c-standard', label: 'C standard', tuning: 'C2 F2 Bb2 Eb3 G3 C4' },
  { value: 'drop-d', label: 'Drop D', tuning: 'D2 A2 D3 G3 B3 E4' },
  { value: 'double-drop-d', label: 'Double drop D', tuning: 'D2 A2 D3 G3 B3 D4' },
  { value: 'drop-c-sharp', label: 'Drop C♯', tuning: 'C#2 G#2 C#3 F#3 A#3 D#4' },
  { value: 'drop-c', label: 'Drop C', tuning: 'C2 G2 C3 F3 A3 D4' },
  { value: 'drop-b', label: 'Drop B', tuning: 'B1 F#2 B2 E3 G#3 C#4' },
  { value: 'dadgad', label: 'DADGAD', tuning: 'D2 A2 D3 G3 A3 D4' },
  { value: 'open-c', label: 'Open C', tuning: 'C2 G2 C3 G3 C4 E4' },
  { value: 'open-d', label: 'Open D', tuning: 'D2 A2 D3 F#3 A3 D4' },
  { value: 'open-e', label: 'Open E', tuning: 'E2 B2 E3 G#3 B3 E4' },
  { value: 'open-g', label: 'Open G', tuning: 'D2 G2 D3 G3 B3 D4' },
  { value: 'open-a', label: 'Open A', tuning: 'E2 A2 E3 A3 C#4 E4' },
  { value: '7-string', label: '7-string standard', tuning: 'B1 E2 A2 D3 G3 B3 E4' },
  { value: '7-string-half-step-down', label: '7-string half step down', tuning: 'Bb1 Eb2 Ab2 Db3 Gb3 Bb3 Eb4' },
  { value: '7-string-whole-step-down', label: '7-string whole step down', tuning: 'A1 D2 G2 C3 F3 A3 D4' },
  { value: '7-string-drop-a', label: '7-string drop A', tuning: 'A1 E2 A2 D3 G3 B3 E4' },
  { value: '7-string-drop-g', label: '7-string drop G', tuning: 'G1 D2 G2 C3 F3 A3 D4' },
  { value: '7-string-open-g', label: '7-string open G (Russian)', tuning: 'D2 G2 B2 D3 G3 B3 D4' },
  { value: '8-string', label: '8-string standard', tuning: 'F#1 B1 E2 A2 D3 G3 B3 E4' },
  { value: '8-string-half-step-down', label: '8-string half step down', tuning: 'F1 Bb1 Eb2 Ab2 Db3 Gb3 Bb3 Eb4' },
  { value: '8-string-drop-e', label: '8-string drop E', tuning: 'E1 B1 E2 A2 D3 G3 B3 E4' },
  { value: '9-string', label: '9-string standard', tuning: 'C#1 F#1 B1 E2 A2 D3 G3 B3 E4' },
  { value: '9-string-drop-b', label: '9-string drop B', tuning: 'B0 F#1 B1 E2 A2 D3 G3 B3 E4' },
  { value: '12-string', label: '12-string standard', tuning: 'E3 E2 A3 A2 D4 D3 G4 G3 B3 B3 E4 E4' },
  { value: '12-string-half-step-down', label: '12-string half step down', tuning: 'Eb3 Eb2 Ab3 Ab2 Db4 Db3 Gb4 Gb3 Bb3 Bb3 Eb4 Eb4' },
  { value: '12-string-drop-d', label: '12-string drop D', tuning: 'D3 D2 A3 A2 D4 D3 G4 G3 B3 B3 E4 E4' },
  { value: 'bass', label: 'Bass', tuning: 'E1 A1 D2 G2' },
  { value: 'bass-half-step-down', label: 'Bass half step down', tuning: 'Eb1 Ab1 Db2 Gb2' },
  { value: 'bass-drop-d', label: 'Bass drop D', tuning: 'D1 A1 D2 G2' },
  { value: 'ukulele', label: 'Ukulele', tuning: 'G4 C4 E4 A4' },
  { value: 'baritone-ukulele', label: 'Baritone ukulele', tuning: 'D3 G3 B3 E4' },
  { value: 'bass-5-string', label: '5-string bass', tuning: 'B0 E1 A1 D2 G2' },
  { value: 'banjo', label: 'Banjo (open G)', tuning: 'G4 D3 G3 B3 D4' },
  { value: 'bass-6-string', label: '6-string bass', tuning: 'B0 E1 A1 D2 G2 C3', offsets: false }
]

// the built-in ones, or a list of built-in names and presets of one's own ({ value, label, tuning }); unknown names
// are left out
export const resolvePresets = list => {
  if (!Array.isArray(list)) {
    return PRESETS
  }
  return list
    .map(item => typeof item === 'string' ? PRESETS.find(({ value }) => value === item) : item)
    .filter(item => item && item.value && item.tuning)
}
