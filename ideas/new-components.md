# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02); `bc-stepper` is built (branch `feat_stepper`). Suggested order at the end.

Picked to fill the gaps users notice first: the library already has most basics (forms, overlays, data display), but
no date input, no anchored floating panel and no multi-step flow. Most of these can be assembled from existing
components. `bc-date-picker`, `bc-stepper` and `bc-chip-input` existed in the previous (Vue 2) version of Becquerel,
so their old API and demos are a starting point: port and adapt rather than design from scratch.

All of them follow the usual conventions (see `CLAUDE.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 1. `<bc-popover>` (overlay, building block)

A floating panel anchored to any element, for real content (forms, lists, pickers). Sits between `bc-tooltip` (text
only) and `bc-dialog-box` (covers the screen).

- Props: `v-model:visible`, `anchor` (element, ref or CSS selector; default: the `activator` slot), `placement`
  (`'bottom-start'`, `'top'`, `'right-end'`, ...), `offset`, `flip` (move to the opposite side when there's no room,
  default `true`), `trigger` (`'click'`, `'hover'`, `'focus'`, `'manual'`), `close-on-click-outside`,
  `close-on-escape`, `width` / `max-width` / `max-height`, `z-index`, plus `elevation`, `roundness`.
- Slots: `activator` (`{ toggle, visible }`), `default`.
- Events: `update:visible`.
- Positioning: own small implementation (`getBoundingClientRect` + viewport checks, re-positioned on scroll/resize via
  `ResizeObserver`) or `@floating-ui/dom` as a `dependency` (small, battle-tested, but a new runtime dependency of
  the library). Decide before starting.
- Teleport to `body` (or a `teleport-to` prop), so `overflow: hidden` parents don't clip it.
- Payoff: `bc-date-picker`, `bc-chip-input` suggestions and `bc-dropdown` could all use it; it also solves the
  roadmap item "bc-dropdown: dynamic dropdown position".

## 2. `<bc-date-picker>` + `<bc-calendar>` (forms)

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

## 4. `<bc-chip-input>` (forms)

Tags input: type, press Enter (or comma), get a `bc-chip`; Backspace on an empty input removes the last chip.

- Props: `v-model:value` (array of strings), `suggestions` (array; filtered while typing, shown in a `bc-popover`
  list), `allow-custom` (only suggestions vs anything), `max`, `unique` (default `true`), `separators`
  (default `['Enter', ',']`), plus the `bc-text-field` ones (`label`, `hint`, `placeholder`, `error`, `block`) and the
  `bc-chip` ones (`chip-color`, `chip-variant`).
- Events: `update:value`, `add`, `remove`.
- Paste: split pasted text by the separators.
- Built and documented (names differ from the plan above: `v-model:chips` instead of `v-model:value`, `allow-duplicates`
  (default `false`) instead of `unique`): `max`, `separators` (`KeyboardEvent.key` values; single characters, line
  breaks and tabs also split pasted text), trimmed values (empty ones ignored), `add`/`remove` events (chip, index),
  Backspace on the empty field. No inner `<form>`: separator keys are handled on keydown, so the component can sit
  inside a `bc-async-form`. Then: `label`/`hint` (rendered by the chip input itself, above/below the whole component,
  not by the inner text field), `labels-uppercase`, `error`, `validate(value, chips)` (true, false or a message shown
  in place of the hint until the user types again), `case-sensitive`, `icon`/`icon-provider`; `disabled` makes the
  root inert (not focusable); `editable` (double-click puts a chip back in the field, saved in place, the `edit` event) and `readonly`. Not planned for now: object chips, keyboard navigation between chips. `block` was left out: the component is always full width. Next: suggestions, after
  `bc-popover`.

## 5. `<bc-command-palette>` (ui)

A Ctrl/⌘+K search dialog with keyboard navigation over actions or pages. Built from `bc-dialog-box`, `bc-text-field`,
`bc-list` and `bc-kbd`, so it shows off the library.

- Props: `v-model:visible`, `items` (`[{ label, value, icon, group, keywords, shortcut }]`), `shortcut`
  (default `'mod+k'`, `mod` = ⌘ on macOS, Ctrl elsewhere; `null` to disable), `placeholder`, `no-results-text`,
  `fuzzy-search` (like `bc-dropdown`), `max-results`.
- Events: `update:visible`, `select` (the item).
- Keyboard: ArrowUp/Down, Enter, Escape; groups rendered as list headers.
- The docs site could use it as its own search (all routes from `src/helpers/router.js`): the demo doubles as a
  real feature.

## 6. Smaller additions

- **`<bc-carousel>`**: slides (default slot, one child per slide), arrows, dots, swipe (pointer events), `autoplay`
  with `interval`, `loop`, `v-model:slide`. Combines well with `bc-lazy-image` / `bc-ambient-image`.
- **`<bc-copy-btn>`**: a `bc-btn` that copies its `text` prop and briefly shows a check icon
  (`copied-icon`, `copied-duration`), emitting `copy`. The docs site already has the clipboard logic
  (`copyToClipboard` in `src/mixins/methods.js`) to move into the library.
- **`<bc-otp-input>`**: `length` separate boxes for one-time codes, `v-model:value` (string), auto-advance, Backspace
  goes back, pasting a whole code fills all boxes, `type` (`'number'`/`'text'`), `mask`, emitting `complete`.

## Not proposed (already covered)

Accordion (`bc-collapsible`), toast (`bc-snackbar`, `bc-notification`), select/autocomplete (`bc-dropdown` with
`searchable`), segmented control (`bc-btn-group`), stat/metric (`bc-kpi`), file input (`bc-upload`), tree
(`bc-treeview`).

## Suggested order

1. `bc-popover`: small to moderate effort, and the base for 2 and 4 (and the dropdown positioning roadmap item).
2. `bc-date-picker` / `bc-calendar`: biggest gap, biggest effort; port the Vue 2 version's API.
3. `bc-chip-input` or `bc-stepper`: mid-size, both ports of the old versions.
4. `bc-command-palette`: mid-size, also gives the docs site a search.
5. The smaller ones whenever there's a gap in a release.

Alternatively, or in between: a release finishing the open roadmap items of existing components (half-star
`bc-rating`, full-width `bc-snackbar`/`bc-notification` on small screens, the rest of `bc-treeview`).
