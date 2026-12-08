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

## 2. Form components

Noted on 2026-12-08, in suggested order: number field and autocomplete first, then shared validation (it matters more
for real apps than any single new component).

- **`<bc-number-field>`**: +/- buttons, `min`/`max`/`step`, arrow keys and PageUp/PageDown, locale formatting
  (`1,234.5` vs `1.234,5`, `Intl.NumberFormat`), optional prefix/suffix (`€`, `kg`). A text field with
  `type="number"` handles this poorly.
- **`<bc-autocomplete>`**: free text with suggestions loaded while typing (e.g. from an API): debounce, a `loading`
  state, a "no results" text. `<bc-dropdown searchable>` only filters a fixed list and doesn't accept free text. Can
  reuse the dropdown's `bc-popover` panel and its keyboard/ARIA code (combobox, `aria-activedescendant`, type-ahead).
- **`<bc-checkbox-group>`**: the counterpart of `<bc-radio-group>`: `v-model:value` as an array, horizontal or
  vertical layout, an optional "select all" checkbox with an indeterminate (partly checked) state.
- **Input masks**: phone numbers, IBAN, credit cards, postcodes. Decided (2026-12-08): a `mask` prop on
  `<bc-text-field>`, not a `v-mask` directive:
  - a directive runs on the component's root, not its `<input>` (`<bc-text-field>` doesn't forward attributes to it), so
    it would have to search the DOM for the input;
  - a mask decides the value (masked `+49 170 1234567` or raw `491701234567`); a directive rewriting the input's text
    behind the component would let the emitted value, `currentValue` and the shown text drift apart;
  - caret position after inserted separators, paste, deleting across separators, a pattern placeholder (`__/__/____`)
    and "is the value complete" (validation, the `error` state) all belong inside the field;
  - library directives are for behaviour that works on any element (ripple, tooltip, intersect); field behaviour is
    props (`clearable`, `reveal`, `max-length`).

  The logic goes into pure helpers (parse, format, unmask, caret position) in their own module, e.g.
  `text-field/mask.js` (like `calendar/dates.js`), so a thin directive for plain `<input>`s could wrap them later if
  asked for. Components built on the text field get it through their pass-through props (e.g. the date picker's
  `text-field-props`). API sketch: `mask="+## ### #######"` (`#` digit, `A` letter, `*` any character) or a
  function for dynamic masks (card types, phone formats per country), plus a prop to emit the raw instead of the masked
  value.
- **Segmented control**: a few options as joined buttons instead of radios. `<bc-btn-group>` nearly does it (the data
  table's Any/Yes/No filter uses it); it would need its own `v-model:value` and radio-group semantics for screen
  readers.
- **Tree select**: a dropdown whose items are a `<bc-treeview>`, for nested categories.
- **Password field extras**: a strength meter under the field (`<bc-text-field>` already has `reveal`).
- **Shared validation**: a `rules` prop understood by every field (required, min/max, pattern, custom and async
  functions), the error shown in the field's hint area; `<bc-async-form>` could then validate all fields before
  submitting.

A combined date-time picker is listed under the date and time follow-ups below; `bc-editor` (out only temporarily)
would come back as a form component too.

## 3. Follow-ups for the date and time components

Considered while building `bc-calendar`, `bc-date-picker` and `bc-time-picker`, not done yet:

- Date and time pickers: time ranges (from–to), a combined date-time picker, `disabled-times`, month/year-only pickers,
  text formats with month names (`MMM`).
- Calendar: public `goTo()`/`goToToday()`/`clear()` (`cancelRange()` is public and documented since 2026-12-07), a `day-class` function, a `readonly` mode,
  `multiple` dates.
- Date picker: `focusCalendar()`, a `presets` prop (presets work through the `footer` slot today), an `invalid`
  event for rejected typed text.
