# Chord Diagram (`bc-chord-diagram`)

Docs: https://bcq-ui.brandcompete.com/ui/chord-diagram/

The `chord-diagram` [UI component](https://bcq-ui.brandcompete.com/ui/) draws the fingering of a chord as a sharp SVG at any size, from the shorthand guitarists use: `frets="x32010"` is a C major. It shows finger numbers, finds barres on its own and moves up the neck when the chord does. The number of strings follows the chord, so ukulele, bass and 7- and 8-string guitars work too, in upright, horizontal and left-handed layouts. With `playable` a button strums the chord, without any audio files. `download()` saves the diagram as a PNG, JPEG or SVG file.

## `<bc-chord-diagram>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `barres` | Array |  | undefined | The barres as `[{ fret, from, to }]`, the strings numbered as guitarists do: from the lowest (6 on a guitar, the default of `from`) to 1 (the default of `to`). Without it, a finger on several strings of the same fret in `fingers` is a barre; `[]` draws none |
| `color` | String |  | 'primary' | The color of the dots and barres: a theme color (`primary`, `success`, ...), which follows the light and dark theme, or any CSS [color](https://bcq-ui.brandcompete.com/content/colors/) value |
| `fingers` | String \| Array |  | '' | The finger on each string, the lowest string first: `1` (index) to `4` (little finger), `T` for the thumb, `-` for none, e.g. `-32-1-` |
| `fret-count` | Number |  | 4 | How many frets are shown at least; more when the chord needs them |
| `frets` | String \| Array |  | '' | The fret on each string, the lowest string first: `x` for a muted string, `0` for an open one, e.g. `x32010`. Frets from 10 up need separators (`x 10 12 12 11 10`, spaces, commas or dashes) or an array. Its length is the number of strings |
| `horizontal` | Boolean |  | false | Lays the neck down: the nut on the left and the lowest string at the bottom, as in tabs |
| `labels` | Object |  | {} | Texts merged over `{ diagram: 'Chord diagram', position: '{fret}fr', muted: 'string {string} muted', open: 'string {string} open', fretted: 'string {string} fret {fret}', barre: 'barre on fret {fret} from string {from} to {to}', fingers: { 1: 'index finger', 2: 'middle finger', 3: 'ring finger', 4: 'little finger', T: 'thumb' }, play: 'Play chord' }`: `position` is shown beside the first fret of chords up the neck, `play` (followed by the chord's name) names the play button, the others describe the chord to screen readers |
| `left-handed` | Boolean |  | false | Mirrors the diagram for left-handed players |
| `name` | String |  | '' | The chord's name, shown above the diagram; long names get smaller |
| `playable` | Boolean |  | false | Shows a play button below the diagram that strums the chord. The sound is synthesized in the browser, no audio files are loaded |
| `size` | String |  | '168px' | The width in any suitable CSS unit; the height follows from the strings, frets and texts |
| `start-fret` | Number |  | undefined | The first fret shown. By default the diagram starts at the nut when the chord fits there, else at the chord's lowest fret; a higher number than that is lowered to it |
| `synth` | Boolean |  | true | Turn it off to play sounds of your own: the button and `play()` then only emit `play` |
| `tuning` | String \| Array |  | '' | The strings' names, shown at the end of the strings, the lowest first: e.g. `EADGBE`, `DADF#AD`, `GCEA` or an array. It also sets the notes `playable` sounds: octaves are guessed for common instruments, or given (not shown) as in `G4 C4 E4 A4`. Without a tuning 4 strings sound as a ukulele, 5 as a banjo, 6 to 9 and 12 as a guitar |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `play` | Object | The chord is strummed: `{ notes, direction, gap }`, the notes in the order they sound, each as `{ string, fret, note, midi, frequency }` (e.g. `note: 'C3'`) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `download(fileName, format, scale, background)` | Promise | Saves the diagram as a file, by default named after the chord: `png` (the default), `jpeg` or `svg`, the images at `scale` times the size on the page (2); `background` a CSS color or `transparent`, by default white, or black in the dark theme |
| `play({ direction, gap })` | Promise | Strums the chord, also without `playable`: `direction` is `down` (the default, from the lowest string) or `up`, `gap` the milliseconds between the strings (30; about 250 for an arpeggio). Browsers only allow sound after a click or key press; resolves to `false` when nothing sounds |
| `stop()` | undefined | Silences the chord; starting another one does too |
| `toBlob(format, scale, background)` | Promise | The diagram as a Blob, e.g. for an upload |
| `toDataURL(format, scale, background)` | Promise | The diagram as a data URL |
| `toSVG(background)` | String | The diagram as svg markup, its look inlined, so it shows the same outside the page |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-4']">
      <bc-chord-diagram v-for="chord in chords" :key="chord.name" :name="chord.name" :frets="chord.frets" :fingers="chord.fingers" color="info" playable />
    </bc-container>
    <bc-container :class="['mt-4', 'flex', 'flex-wrap', 'gap-4']">
      <!-- frets from 10 up: separated by spaces, or an array -->
      <bc-chord-diagram ref="chord" name="Gm" frets="x 10 12 12 11 10" fingers="-13421" tuning="EADGBE" color="discovery" />
      <!-- a 7-string guitar -->
      <bc-chord-diagram name="Bm" frets="0x24432" fingers="--13421" tuning="BEADGBE" size="188px" color="danger" />
      <!-- a ukulele, lying down -->
      <bc-chord-diagram name="C (ukulele)" frets="0003" fingers="---3" tuning="GCEA" horizontal />
    </bc-container>
    <bc-container :class="['mt-3', 'flex', 'flex-wrap', 'gap-2']">
      <!-- synthesized, no audio files; gap: milliseconds between the strings -->
      <bc-btn variant="soft" @click="$refs.chord.play({ gap: 250 })">Play Gm as an arpeggio</bc-btn>
      <bc-btn variant="soft" @click="$refs.chord.download('gm', 'png')">Download Gm as PNG</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      chords: [
        { name: 'C', frets: 'x32010', fingers: '-32-1-' },
        { name: 'G', frets: '320003', fingers: '21---3' },
        { name: 'F', frets: '133211', fingers: '134211' }
      ]
    }
  }
}
</script>
```
