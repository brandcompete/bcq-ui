# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02).

Picked to fill the gaps users notice first: the library already has most basics (forms, overlays, data display), but
no date input yet. Most of these can be assembled from existing
components. `bc-date-picker`, `bc-stepper` and `bc-chip-input` existed in the previous (Vue 2) version of Becquerel,
so their old API and demos are a starting point: port and adapt rather than design from scratch.

All of them follow the usual conventions (see `CLAUDE.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 1. `<bc-date-picker>` + `<bc-calendar>` (forms)

The most obvious missing form control. `bc-calendar` is the month grid on its own (usable inline, e.g. for
availability views); `bc-date-picker` is a `bc-text-field`-style input opening a `bc-calendar` in a `bc-popover`.

- `bc-calendar` props: `v-model:value` (ISO string `'2026-12-02'`, or an array of two for ranges), `range`,
  `min` / `max`, `disabled-dates` (array or function), `first-day-of-week` (default `1`, Monday), `locale`
  (month/day names via `Intl.DateTimeFormat`, no date library), `show-week-numbers`, `color`, `variant`.
- `bc-calendar` slots: `day` (custom cell content, e.g. dots for events).
- `bc-date-picker` props: everything above plus the text-field ones (`label`, `hint`, `placeholder`, `clearable`,
  `error`, `block`), `format` (display format, e.g. `'dd.MM.yyyy'`), `close-on-select`.
- Events: `update:value`, `update:month` (when navigating months, for loading data).
- Keyboard: arrow keys move the focus by day/week, PageUp/PageDown by month, Enter selects, Escape closes.
- Open questions: the value as ISO string vs `Date` (ISO strings are timezone-safe and JSON-friendly: recommended);
  typing a date into the input (parse with `format`) or picking only; a time picker now or later.

## 2. `<bc-command-palette>` (ui)

A Ctrl/⌘+K search dialog with keyboard navigation over actions or pages. Built from `bc-dialog-box`, `bc-text-field`,
`bc-list` and `bc-kbd`, so it shows off the library.

- Props: `v-model:visible`, `items` (`[{ label, value, icon, group, keywords, shortcut }]`), `shortcut`
  (default `'mod+k'`, `mod` = ⌘ on macOS, Ctrl elsewhere; `null` to disable), `placeholder`, `no-results-text`,
  `fuzzy-search` (like `bc-dropdown`), `max-results`.
- Events: `update:visible`, `select` (the item).
- Keyboard: ArrowUp/Down, Enter, Escape; groups rendered as list headers.
- The docs site could use it as its own search (all routes from `src/helpers/router.js`): the demo doubles as a
  real feature.

## 3. Smaller additions

- **`<bc-carousel>`**: slides (default slot, one child per slide), arrows, dots, swipe (pointer events), `autoplay`
  with `interval`, `loop`, `v-model:slide`. Combines well with `bc-lazy-image` / `bc-ambient-image`.
- **`<bc-copy-btn>`**: a `bc-btn` that copies its `text` prop and briefly shows a check icon
  (`copied-icon`, `copied-duration`), emitting `copy`. The docs site already has the clipboard logic
  (`copyToClipboard` in `src/mixins/methods.js`) to move into the library.
