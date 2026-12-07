# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02; the calendar, date picker, time picker and command palette were done on 2026-12-07
and removed from this list).

Picked to fill the gaps users notice first. Most of these can be assembled from existing components.

All of them follow the usual conventions (see `CLAUDE.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 1. Smaller additions

- **`<bc-carousel>`**: slides (default slot, one child per slide), arrows, dots, swipe (pointer events), `autoplay`
  with `interval`, `loop`, `v-model:slide`. Combines well with `bc-lazy-image` / `bc-ambient-image`.
- **`<bc-copy-btn>`**: a `bc-btn` that copies its `text` prop and briefly shows a check icon
  (`copied-icon`, `copied-duration`), emitting `copy`. The docs site already has the clipboard logic
  (`copyToClipboard` in `src/mixins/methods.js`) to move into the library.

## 2. Follow-ups for the date and time components

Considered while building `bc-calendar`, `bc-date-picker` and `bc-time-picker`, not done yet:

- Date and time pickers: time ranges (from–to), a combined date-time picker, `disabled-times`, month/year-only pickers,
  text formats with month names (`MMM`).
- Calendar: public `goTo()`/`goToToday()`/`clear()` (`cancelRange()` is public and documented since 2026-12-07), a `day-class` function, a `readonly` mode,
  `multiple` dates.
- Date picker: `focusCalendar()`, a `presets` prop (presets work through the `footer` slot today), an `invalid`
  event for rejected typed text.
