# Guitar Tuner (`bc-guitar-tuner`)

Docs: https://bcq-ui.brandcompete.com/ui/guitar-tuner/

The `guitar-tuner` [UI component](https://bcq-ui.brandcompete.com/ui/) plays the notes of a guitar's strings, so you can tune to them by ear: press a string and it repeats until you press it again. It knows the common tunings, from standard and drop D to DADGAD and open C, for guitars with 6, 7, 8, 9 or 12 strings, basses, ukuleles and banjos, and takes your own. A4 can be set to something other than 440 Hz. The sound is made in the browser: no audio files, no microphone.

## `<bc-guitar-tuner>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:preset` | String |  | 'standard' | The tuning by its name: `standard`, `half-step-down`, `whole-step-down`, `c-standard`, `drop-d`, `double-drop-d`, `drop-c-sharp`, `drop-c`, `drop-b`, `dadgad`, `open-c`, `open-d`, `open-e`, `open-g`, `open-a`, `7-string`, `7-string-half-step-down`, `7-string-whole-step-down`, `7-string-drop-a`, `7-string-drop-g`, `7-string-open-g`, `8-string`, `8-string-half-step-down`, `8-string-drop-e`, `9-string`, `9-string-drop-b`, `12-string`, `12-string-half-step-down`, `12-string-drop-d`, `bass`, `bass-half-step-down`, `bass-drop-d`, `ukulele`, `baritone-ukulele`, `bass-5-string`, `banjo`, `bass-6-string`, or one of `presets`. An unknown name shows the first preset |
| `v-model:reference` | Number |  | 440 | The frequency of A4 in Hz, which all notes follow; the field takes 400 to 480 |
| `v-model:repeat` | Boolean |  | true | Plucks a pressed string again and again until it is pressed once more; otherwise every press plucks it once |
| `color` | String |  | 'primary' | The theme color of the strings and controls |
| `controls` | Array |  | ['strings', 'preset', 'reference', 'all', 'repeat'] | The controls shown; leave one out to hide it: `strings` is the number of strings (only when the presets differ in it; choosing one selects its first preset and lists only the tunings for it), `preset` the tuning dropdown, `reference` A4, `all` the button playing all strings and `repeat` the switcher. E.g. `['all', 'repeat']` for a fixed tuning set with `preset`; `[]` shows only the strings |
| `disabled` | Boolean |  | false | Disables all controls and silences the tuner |
| `icon-play` | String |  | 'play' | The icon of the button playing all strings |
| `icon-preset` | String |  | 'guitar-electric' | The icon in the tuning's dropdown |
| `icon-provider` | String |  | 'mdi' | [Icon](https://bcq-ui.brandcompete.com/content/icon/) provider |
| `icon-stop` | String |  | 'stop' | The icon of that button while it plays |
| `inert` | Boolean |  | false | Makes the tuner unusable without changing its look |
| `interval` | Number |  | 3000 | The milliseconds from one pluck of a repeated string to the next (at least 500) |
| `labels` | Object |  | {} | Texts merged over `{ tuner: 'Guitar tuner', preset: 'Tuning', reference: 'A4 (Hz)', repeat: 'Repeat', all: 'Play all strings', stop: 'Stop', strings: 'Strings', string: 'String {string}, {note}, {frequency} Hz', offset: 'semitones from standard: {offset}', presets: {} }`; `presets` holds other names for presets by their value, e.g. `{ standard: 'Standard-Stimmung' }` |
| `left-handed` | Boolean |  | false | Shows the lowest string on the right |
| `presets` | Array |  | undefined | The tunings to choose from: names of built-in ones and your own as `{ value, label, tuning }`, the tuning from the lowest string with octaves, e.g. `C2 G2 C3 F3 C4 E4` (without octaves they are guessed). With `offsets: false` the distances from a guitar's standard tuning aren't shown. By default all built-in ones |
| `size` | String |  | 'sm' | The size of the controls: any [font size](https://bcq-ui.brandcompete.com/content/typography/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `play` | Object | A string, or all of them, started to sound: `{ notes }`, each as `{ string, note, midi, frequency }`, e.g. `{ string: 6, note: 'D2', midi: 38, frequency: 73.42 }` |
| `stop` | undefined | The sound is over: stopped, faded out, or replaced by another component's (e.g. a [chord diagram](https://bcq-ui.brandcompete.com/ui/chord-diagram/)) |
| `update:preset` | String | The tuning was changed |
| `update:reference` | Number | The frequency of A4 was changed |
| `update:repeat` | Boolean | Repeat was switched on or off |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `play(string)` | Promise | Plays a string by its number, 1 being the highest. Browsers only allow sound after a click or key press; resolves to `false` when nothing sounds |
| `playAll()` | Promise | Plays all strings once, one after the other from the lowest |
| `stop()` | undefined | Silences the tuner |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-guitar-tuner v-model:preset="preset" v-model:reference="reference" color="info" @play="onPlay" @stop="sounding = ''" />
    <p :class="['mt-3', 'text-center']">{{ preset }}, A4 = {{ reference }} Hz {{ sounding }}</p>
    <!-- some built-in presets by name and one of your own, without the other controls -->
    <bc-guitar-tuner preset="nick-drake" :presets="presets" :controls="['preset']" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      preset: 'drop-d',
      reference: 440,
      sounding: '',
      presets: [
        'standard',
        'dadgad',
        { value: 'nick-drake', label: 'CGCFCE', tuning: 'C2 G2 C3 F3 C4 E4' }
      ]
    }
  },
  methods: {
    onPlay ({ notes }) {
      this.sounding = `(${notes.map(({ note }) => note).join(' ')})`
    }
  }
}
</script>
```
