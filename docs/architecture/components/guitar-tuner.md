# `<bc-guitar-tuner>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-guitar-tuner>` (ui) plays notes to tune to by ear; it never listens (a tuner that does is an idea for `<bc-stomp-box type="tuner">`, `ideas/pedalboard.md`) and has nothing to do with the pedalboard.

The preset is the only state of the tuning: the number of strings follows from it, and the control for it just selects the first preset with that many (so `presets.js` has the most usual one first for each count) and filters the dropdown. `resolvePresets()` turns the `presets` prop (built-in names and objects) into a list. Notes, octaves and the distance from a guitar's standard tuning come from `utils/tuning.js`, shared with `<bc-chord-diagram>`; the names shown are the ones written in the tuning (E♭, not D♯).

Sound: `playStrings()` in `utils/pluck.js` (see `chord-diagram.md`). Repeating is a looping audio buffer as long as `interval`, not a timer, so it stays regular in a background tab. There is one sound per page: `ended` resolves for whatever reason it is over (also another component's sound), which is the only place that resets `playing` and emits `stop`; a sound the component replaced itself is no longer `this.sound` by then, so it emits nothing. Changing A4 plucks the sounding string again at the new pitch.

Each string is one button (note, string line, frequency) with `aria-pressed` while repeating. With 12 strings the row wraps on phones.
