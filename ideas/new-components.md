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
- **`<bc-terminal>`**: the display mode is done (3.10.0): `lines` (strings are commands, objects set the type),
  prompt, title bar, copy button for the commands only, typing animation. Not an emulator: real terminals (ANSI codes,
  cursor control, process output) are xterm.js's job. Planned next, an interactive mode on top of the same API: an
  `interactive` prop adding an input line after the lines (focus on click, ↑/↓ history), a `commands` object of
  name → handler (returning text, line objects or a Promise; unknown names print "command not found"), a `command`
  event for handling input in the app, built-ins `clear` and `help`, the output area as `role="log"`. The docs
  site's install commands (`install-bcq`) use the display mode; the development command list could too.

## 2. Form components

Noted on 2026-12-08, in suggested order: number field and autocomplete first, then shared validation (it matters more
for real apps than any single new component).

- **`<bc-number-field>`**: +/- buttons, `min`/`max`/`step`, arrow keys and PageUp/PageDown, locale formatting
  (`1,234.5` vs `1.234,5`, `Intl.NumberFormat`), optional prefix/suffix (`€`, `kg`). A text field with
  `type="number"` handles this poorly.
- **`<bc-autocomplete>`**: free text with suggestions loaded while typing (e.g. from an API): debounce, a `loading`
  state, a "no results" text. `<bc-dropdown searchable>` only filters a fixed list and doesn't accept free text. Can
  reuse the dropdown's `bc-popover` panel and its keyboard/ARIA code (combobox, `aria-activedescendant`, type-ahead).
- **`<bc-checkbox-group>`**: done (3.11.0). Built from an `items` prop rather than child components like
  `<bc-radio-group>`, because "select all" needs every value; adds `max` and disabled items that keep their state.
- **Input masks**: done (3.9.0) as a `mask` prop on `<bc-text-field>`, not a directive; the reasons and how it works:
  the `<bc-text-field>` masks note in `CLAUDE.md`. Possible follow-ups: case transforms (e.g. uppercase IBAN letters),
  the date picker passing a mask matching its `format` through `text-field-props`, a thin `v-mask` directive for plain
  `<input>`s over the same helpers if asked for.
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
