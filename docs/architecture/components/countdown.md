# `<bc-countdown>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

- **Time**: `remaining` (ms) is always `endAt - Date.now()`, never counted down, so late timeouts in background tabs don't
  matter; `visibilitychange` updates at once. `schedule()` waits for the next change of the shown time (`MAX_DELAY` at most).
- **Rounded up** to the smallest unit (`shown`): 0 appears exactly at the end, and a duration starts at its full number.
- **Server rendering**: with `value`, `remaining` is `null` until mounted and dashes are rendered, as the server's clock would
  give other numbers (hydration mismatch). A `duration` renders its full time.
- **Pausing** clears `endAt`; a duration gets a new one from `remaining`, a date its own again.
- **Unit names** come from `Intl.NumberFormat` (`style: 'unit'`), so `labels` only holds `finished`.
- **Digits**: `<bc-number-ticker mode="roll">` with `from` = `value`, so it doesn't roll when it appears.
- **Screen readers**: `role="timer"` (not live) with the time as sr-only text, the numbers `aria-hidden`; only the end is
  announced, through the `status` element.
