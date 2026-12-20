# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02, section 4 from 2026-12-11). Only open items: done ones are removed (the
release notes list them).

Picked to fill the gaps users notice first. Most of these can be assembled from existing components.

All of them follow the usual conventions (see `CLAUDE.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 1. Smaller additions

Nothing open: the copy button, the terminal's interactive mode and swipeable tabs are done (2026-12-15).

## 2. Form components

Noted on 2026-12-08.

- **Input mask follow-ups** (the `mask` prop of `<bc-text-field>`, see `CLAUDE.md`): case transforms (e.g. uppercase IBAN letters),
  the date picker passing a mask matching its `format` through `text-field-props`, a thin `v-mask` directive for plain
  `<input>`s over the same helpers if asked for.
- **Shared validation follow-ups** (`src/bcq-ui/mixins/validation.js`): rules for
  the fields not covered yet (`<bc-rating>`, `<bc-slider>`, `<bc-range-slider>`, `<bc-knob>`,
  `<bc-color-picker>`); a visible "checking…" state for async rules (`ruleChecking` exists, nothing shows it); a
  debounce for async rules with `validate-on="input"`; `<bc-chip-input>` has no `validate()` method
  (its `validate` prop, which checks single chips, takes the name), only `resetValidation()` and the form's.

`bc-editor`'s validation is under its follow-ups (4.4).

## 3. Follow-ups for the date and time components

Considered while building `bc-calendar`, `bc-date-picker` and `bc-time-picker`:

- Date and time pickers: time ranges (from–to), date-time ranges in `bc-date-time-picker`, `disabled-times`,
  month/year-only pickers, text formats with month names (`MMM`).
- Calendar: public `goTo()`/`goToToday()`/`clear()`, a `day-class` function, a `readonly` mode, `multiple` dates.
- Date picker: `focusCalendar()`, a `presets` prop (presets work through the `footer` slot today), an `invalid`
  event for rejected typed text.

## 4. Proposals from 2026-12-11

Collected on 2026-12-11; names are suggestions. The inner loading overlay, the floating action button, the editor and the chat
message are built; what is left are the editor's follow-ups.

### 4.4 `<bc-editor>` follow-ups

Built on 2026-12-15 (`contenteditable` + `execCommand`, no dependencies). Decided with the user: `execCommand` for
inline formats, lists, alignment, indentation and undo/redo (deprecated, but in every browser, and it keeps the native
undo stack), own code for links, images, styles, pasting and sanitizing; only the new `{ items: [...] }` toolbar
format (Quill's arrays not accepted); images from the computer only as the `upload-image` event (the app uploads and
calls `insert(url)`); the styles are Normal, Heading 1-6, Quote and Code (no Title).

- **Validation**: the shared validation mixin (`rules`, `validate-on`, inside `<bc-async-form>`), and `max-length`
  with a counter (the `footer` slot can hold one meanwhile).
- **Output formats**: `output` `'text'` / `'markdown'`; a `formats` prop limiting the tools and pasted content.
- **Toolbar keyboard**: a single Tab stop (WAI-ARIA toolbar roving tabindex); now every control keeps its Tab stop
  and Left/Right move between them (the alignment radio group keeps its arrows).
- **Tables**, mentions, collaborative editing: only with a headless editor (Tiptap/ProseMirror) as an optional peer
  dependency.
- **Images**: resizing and alignment of inserted images (handles, selection logic); drag and drop / pasting of
  image files (as `upload-image`; a pasted screenshot is lost today).
- **Markdown-style typing**: `# ` becomes a heading, `- ` a list, `**bold**` bold; must not fire when unwanted
  (undoable, off in code blocks).
- **Find and replace**: rarely needed in form-sized editors.

## 5. Small components, proposed on 2026-12-20

Small additions without new dependencies; names are suggestions. From the same list, `<bc-particles>`, `<bc-marquee>`,
`<bc-theme-toggle>`, `<bc-relative-time>`, `<bc-scroll-progress>` and `<bc-image-compare>` are
built (3.26.0).

### Everyday app components

- **`<bc-number-ticker>`**: a number counting up (or down) to its value, formatted with `Intl.NumberFormat`
  (`format-options`, as `<bc-number-field>`), started when it scrolls into view; reduced motion shows the value at
  once; screen readers get only the final value. The home page stats do this already; pairs with `<bc-kpi>`.
- **`<bc-shortcut-input>`**: a field recording a key combination ("press keys…"), shown with `<bc-kbd>`,
  `v-model:value` in the command palette's notation (`mod+shift+k`, `parseShortcut()`/`shortcutKeys()` from
  `command-palette/search.js`); Escape cancels, Backspace clears; for settings pages.
- **`<bc-status-dot>`**: a presence/health dot (online, away, busy, offline, or any color) with an optional pulse
  (off under reduced motion) and an sr-only label; `<bc-avatar>` could take one in its corner.

### Visual and media

- **`<bc-activity-heatmap>`**: a GitHub-style grid of days colored by value (levels of a color's shades), with month
  and weekday labels from `Intl`, a legend and tooltips; ISO dates as in the calendar (`calendar/dates.js`); a
  `role="grid"` with a roving tabindex, or a table for screen readers.
- **`<bc-qr-code>`**: an SVG QR code of a text or URL, the encoder written in the library (~300-400 lines: byte mode,
  error correction levels, masks), `color`/`background`, a logo slot in the middle (with level H); `download()`
  as SVG/PNG.
- **`<bc-signature-pad>`**: a canvas to sign on with pointer events (smoothed strokes, pressure where available),
  undo and clear, `v-model:value` as a data URL (or `toBlob()`), the validation mixin (`rules: ['required']`); a
  form control, so keyboard users need an alternative (e.g. typing the name).

### Fun

- **`this.$bcq.confetti()`**: a one-off burst of confetti from an element or a point, e.g. after a form is sent,
  through the event bus and one app-wide canvas (as the snackbar); could share the sprite code with
  `<bc-particles>`; nothing under reduced motion.
