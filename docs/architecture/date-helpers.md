# Date and time helpers (utils/dates.js)

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

Date and time helpers (`src/bcq-ui/utils/dates.js`, named exports from `src/bcq-ui/index.js`, typed in `lib.d.ts`): friendlier wrappers over `calendar/dates.js` and `time-picker/times.js` (`formatDate(iso, format?)`, `parseDate()`, `localeFormat()`, `formatTime(time, { locale, hour12, seconds })`, `formatRelativeTime(value, options)` (from `relative-time/relative.js`), `parseTime(text, { locale, seconds })`, `toDate()`, `toIso()`, `addDays()`, `addMonths()`, `daysBetween()`, `isoWeek()`; invalid input gives `null`). Docs page `/api/date-and-time-helpers` (block `date and time helpers`, methods only).
