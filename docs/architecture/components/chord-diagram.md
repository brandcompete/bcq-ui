# `<bc-chord-diagram>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-chord-diagram>` (ui): one SVG, display only. `chord-diagram/chord.js` (pure, no drawing) reads the props: `parseFrets()` gives a number or `'x'` per string (lowest string first, as everywhere in the component; anything that is no fret is muted), `parseFingers()` a text or null, `parseTuning()` the note names. Shorthand is one character per string unless it has spaces or commas; dashes only separate when every part is a fret (`x-10-12-12-11-10`), otherwise they are muted strings (`--0232`).

Barres (`findBarres()`): without the `barres` prop, one finger on several strings of a fret is a barre, unless a string between them is open or fretted lower. Given ones use guitarists' string numbers (lowest = the number of strings, highest = 1), converted to places in `frets` (`start`/`end`). A barre is drawn as a thick round-capped line with the finger once in its middle; the dots it covers are left out.

The part of the neck (`findWindow()`): from the nut when the highest fret fits into `fret-count`, else from the lowest fretted one; `start-fret` can only move it down, so no note is ever outside, and rows are added when the chord spans more.

Drawing: every position goes through `point(string, fret)` (fret in rows from the grid's top), the only place that knows `horizontal` and `left-handed`; no SVG transforms, so texts stay upright. `layout` reserves the same room on both sides of an upright diagram, so the name is centered and grids line up whether or not there is a position text. Theme colors go through `--bc-chord-diagram-color|text-light|-dark` like in `<bc-activity-heatmap>`; on CSS colors the finger numbers are black or white, whichever has more contrast (`contrastRatio()`; white for colors it can't read, e.g. `var()`).

The root is `role="img"`, named by the whole fingering in words (`labels`; `fingers` is merged on its own). There is no chord dictionary on purpose: every chord has many voicings, the app brings its own.

Export: `toSVG()`, `toBlob()`, `toDataURL()` and `download()` through `utils/svg-export.js`, as in `<bc-chart>` (web fonts embedded in all but `toSVG()`); sizes are the ones on the page, times `scale` for images. All formats get the theme's background (`themeBackground()`) unless told otherwise (`'transparent'`): the lines have the theme's text color, white ones from the dark theme would be invisible in a viewer with a white page.
