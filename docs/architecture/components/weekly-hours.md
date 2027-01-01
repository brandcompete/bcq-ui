# `<bc-weekly-hours>`, `weekly-hours/hours.js`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-weekly-hours>` (forms): hours per weekday, `{ monday: [{ from, to }], ... }` with English day keys (the shown names come from `Intl`). `hours` mirrors the value, always with all seven days; every change goes through `setDays()`. Each time is a `<bc-time-picker>`, not one with `range`, whose ranges can't pass midnight; its input takes no attributes, so `nameFields()` sets the `aria-label`s after every render.

All calculations are pure functions in `hours.js`: `toInterval()` turns a slot into minutes from the day's midnight (`to: '00:00'` is 1440, an end before the start goes past 1440), `dayProblem()` finds incomplete, reversed and overlapping slots, with the previous night reaching into the day, and `openState()` merges the intervals of three weeks, so that Sunday night and always open need no special cases.

Validation: the problems show under their day at once; `validationRules` adds a check for them to the `rules`, so a form with one isn't submitted. `validationValue` is `null` with every day closed, for `required`.

Status and today need the clock: `now` is `null` until mounted (a server's clock isn't the visitor's), then read every `TICK` ms in `time-zone` (`weekTime()`). The narrow layout is a container query.
