# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02, section 4 from 2026-12-11). Done and removed from this list: the calendar, date picker, time picker and
command palette (2026-12-07), input masks (3.9.0), the terminal's display mode (3.10.0), the checkbox group (3.11.0), the
splitter, the pricing table and vertical tabs (3.14.0), the carousel (3.15.0).

Picked to fill the gaps users notice first. Most of these can be assembled from existing components.

All of them follow the usual conventions (see `CLAUDE.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 1. Smaller additions

- **`<bc-copy-btn>`**: a `bc-btn` that copies its `text` prop and briefly shows a check icon
  (`copied-icon`, `copied-duration`), emitting `copy`. The docs site already has the clipboard logic
  (`copyToClipboard` in `src/mixins/methods.js`) to move into the library.
- **`<bc-terminal>` interactive mode**: on top of the display mode's API (not an emulator: real terminals, with
  ANSI codes, cursor control and process output, are xterm.js's job): an `interactive` prop adding an input line after the lines (focus on click, ↑/↓ history), a `commands` object of
  name → handler (returning text, line objects or a Promise; unknown names print "command not found"), a `command`
  event for handling input in the app, built-ins `clear` and `help`, the output area as `role="log"`. The docs
  site's install commands (`install-bcq`) use the display mode; the development command list could too.

- **`<bc-tabs>` `swipeable`** (noted 2026-12-11, on hold): the panels slide when the tab changes, and swiping the
  content switches tabs, through an internal `<bc-carousel>` (no arrows or dots) synced with `v-model:default-tab`.
  Today bc-tabs reads its panels once on mount and shows the selected one by removing `hidden`; the carousel needs all
  panels rendered in its track as registered slides. So `<bc-tabs-panel>` would detect the carousel (inject
  `bcCarousel`) and register as a slide while keeping `role="tabpanel"`, and the carousel needs two internal options:
  leaving the slide ARIA (`role="group"`, "slide") to the panels, and turning off its own Left/Right keys (the tablist
  uses them). Open question: the panels' height, either the tallest panel (simple, empty space under short tabs) or
  the current panel's height, animated. Vertical tabs keep a horizontal swipe for the panels. Combining a plain
  `bc-tabs` with empty panels and a separate carousel looks right but points the tabs at empty panels, so it isn't a
  pattern to recommend.

## 2. Form components

Noted on 2026-12-08, in suggested order: number field and autocomplete first, then shared validation (it matters more
for real apps than any single new component).

- **`<bc-number-field>`**: +/- buttons, `min`/`max`/`step`, arrow keys and PageUp/PageDown, locale formatting
  (`1,234.5` vs `1.234,5`, `Intl.NumberFormat`), optional prefix/suffix (`€`, `kg`). A text field with
  `type="number"` handles this poorly.
- **`<bc-autocomplete>`**: free text with suggestions loaded while typing (e.g. from an API): debounce, a `loading`
  state, a "no results" text. `<bc-dropdown searchable>` only filters a fixed list and doesn't accept free text. Can
  reuse the dropdown's `bc-popover` panel and its keyboard/ARIA code (combobox, `aria-activedescendant`, type-ahead).
- **Input mask follow-ups** (the `mask` prop of `<bc-text-field>`, see `CLAUDE.md`): case transforms (e.g. uppercase IBAN letters),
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

## 4. Proposals from 2026-12-11

Collected on 2026-12-11; names are suggestions. Each entry lists the planned API (props in alphabetical order besides
the common ones, which every component takes where they make sense: `color`, `variant`, `size`, `roundness`,
`elevation`, `disabled`, `inert`, `icon-provider`, `labels` for screen reader texts). Suggested order, by value and
effort: inner loading overlay, circular progress, ajax bar, floating action button, chat
message, knob, pull to refresh, system bar, editor.

### 4.1 Inner loading overlay (`contained` on `<bc-loading-overlay>`)

Today `<bc-loading-overlay>` covers the whole app (fixed, `z-index`). Most apps also need it over one card, table or
form while that part loads. Rather than a second component, a prop on the existing one:

- **Props**: `contained` (Boolean: covers its parent element instead of the viewport; `position: absolute`, inset 0,
  the parent gets `position: relative` while shown unless it is positioned already), `target` (String selector or
  element: covers that element instead, teleported into it, for markup the overlay can't be placed in), `blur`
  (Number, px of backdrop blur), `delay` (Number, ms before showing, so quick loads don't flash), `message` (String,
  text under the icon).
- **Slots**: `default` (custom content instead of the icon, e.g. a `<bc-circular-progress>`).
- **Events**: `update:visible`, `shown`, `hidden`.
- **Accessibility**: while shown, the covered content is `inert` and `aria-busy="true"` (on the content, never on the
  overlay's own status region, see CLAUDE.md), the "Loading" status as today.
- Several contained overlays can be visible at once; the app-wide one keeps working through `loading-overlay:show`.

### 4.2 `<bc-circular-progress>`

A ring version of `<bc-progressbar>`, for buttons, cards and the loading overlay. svg (a background circle and an arc
drawn with `stroke-dasharray`), so it scales with `size` and needs fill/stroke colors from CSS variables (as the time
picker's clock does).

- **Props**: `comparator` (Number, default 100, the maximum, as in the progressbar), `indeterminate` (Boolean, a
  spinning arc), `label` (String), `rotate` (Number, start angle, default 0 = top), `show-value` (Boolean, the
  percentage in the middle), `percentage-to-fixed` (Number), `thickness` (Number, stroke width in px), `value`
  (Number), `progress-color` (String, as in the progressbar), `track-color` (String).
- **Slots**: `default` (content in the middle instead of the value, e.g. an icon).
- **Accessibility**: `role="progressbar"` with `aria-valuemin/-max/-now` (no `aria-valuenow` while indeterminate), named
  by `label` or `labels.progress`, like `<bc-progressbar>`. No animation under `prefers-reduced-motion` except a slow
  indeterminate pulse.

### 4.3 `<bc-ajax-bar>`

A thin bar at the top (or bottom) of the page that shows activity while requests run, like YouTube's or GitHub's. Built
on `<bc-progressbar>` (its track, colors and `height`), one instance in the app like `<bc-tooltip>`.

- **Props**: `color`, `height` (Number, px, default 3), `position` (`'top'` | `'bottom'`), `reversed` (Boolean),
  `skip-delay` (Number, ms: requests finishing faster never show the bar), `speed` (Number, ms between the fake
  increments while running), `z-index`.
- **Methods**: `start()` (counts: every `start()` needs a `stop()`, so parallel requests keep it running), `stop()`,
  `increment(amount)`, `set(value)`, `done()` (finishes at once, resetting the count).
- **Event bus**: `bc-ajax-bar:start` / `bc-ajax-bar:stop` on `this.$emitter`, so axios interceptors (the docs site,
  create-becquerel's axios option) can drive it without a ref. The docs page would show the interceptor snippet.
- **Events**: `start`, `stop`.
- **Accessibility**: decorative (`aria-hidden`); announcing every request would be noise. Pages should keep their own
  loading states.

### 4.4 `<bc-fab>` (floating action button)

The page's main action as a round button in a corner. `<bc-speed-dial>` is the same button opening more actions; the
two should share the placement code, and the speed dial could use `<bc-fab>` as its trigger.

- **Props**: `extended` (Boolean, shows `label` next to the icon), `hide-on-scroll` (Boolean, slides out while scrolling
  down, back on scrolling up, as `<bc-bottom-navigation>` does), `icon` (String), `label` (String: the text when
  extended, otherwise the `aria-label`/`title`), `offset` (Array of x/y px from the edges), `position` (`'fixed'` |
  `'absolute'` | `'static'`), `scroll-target` (selector for `hide-on-scroll`), `shrink-on-scroll` (Boolean: an
  extended FAB collapses to the icon while scrolling), `to`/`href` (as a link), `x-align` (`'left'` | `'center'` |
  `'right'`), `y-align` (`'top'` | `'bottom'`), `z-index`.
- **Slots**: `default` (instead of the icon), `label`.
- **Events**: `click`.
- **Accessibility**: always named (`label` or `aria-label`); a hidden (scrolled-out) FAB stays focusable and comes back
  on focus.

### 4.5 `<bc-chat-message>` (+ `<bc-chat-typing>`)

One message bubble of a chat or comment thread, for support widgets and AI assistants.

- **Props**: `avatar` (String, image URL, or `avatar-props` for `<bc-avatar>`), `color`/`variant` (the bubble),
  `first`/`last` (Booleans: grouped messages of one sender only show the avatar and name on the first/last, and get
  tighter corners), `name` (String), `sent` (Boolean: the own message, on the right), `status` (`'sending'` | `'sent'`
  | `'delivered'` | `'read'` | `'error'`, icons after the time), `text` (String or Array of strings, one paragraph or
  bubble each), `time` (String, or a Date formatted with `locale`), `html` (Boolean: `text` as sanitized HTML;
  default plain text).
- **Slots**: `default` (the content instead of `text`: markdown, attachments, cards), `avatar`, `name`, `meta`,
  `actions` (reactions, copy, retry; shown on hover/focus).
- **Events**: `retry` (on an `error` message), `avatar-click`.
- **`<bc-chat-typing>`**: the "…" bubble with three animated dots (`name` for "Anna is typing").
- **Accessibility**: messages as list items of a `role="log"` container (a future `<bc-chat>` list, which would also
  keep the scroll at the bottom while new messages come in); the status and time as text for screen readers.

### 4.6 `<bc-knob>`

A rotary control (volume, gain, dials in audio or IoT dashboards). svg like `<bc-circular-progress>`, sharing its arc
drawing.

- **Props**: `angle-range` (Number, degrees of travel, default 270), `inner-label` (Boolean: the value in the middle),
  `label`, `max`, `min`, `readonly`, `show-ticks` (Boolean) with `ticks` (Number), `step`, `thickness`,
  `v-model:value`, `value-template` (a function formatting the shown value, e.g. `v => v + '%'`).
- **Slots**: `default` (the middle).
- **Events**: `update:value` (while turning), `change` (on release).
- **Interaction**: drag around the center (the pointer's angle, as the time picker's clock does) or straight up/down
  (finer on touch); the wheel while hovered or focused.
- **Accessibility**: `role="slider"` with `aria-valuemin/-max/-now/-valuetext`; arrow keys by `step`, PageUp/PageDown by
  10 steps, Home/End to min/max (the time picker's dial is a slider too).

### 4.7 `<bc-pull-to-refresh>`

Pulling the page (or a scroll container) down at its top reloads it, as in mobile apps.

- **Props**: `color` (the spinner), `distance` (Number, px to pull before releasing refreshes, default 80), `disabled`,
  `icon`, `max-distance` (Number, how far the content follows the finger), `scroll-target` (selector; default the
  window).
- **Slots**: `default` (the content), `indicator` (custom pull/refresh indicator, given `{ progress, refreshing }`).
- **Events**: `refresh` with a `done` callback (or the handler returns a Promise): the indicator spins until it is
  called/resolved.
- **Methods**: `trigger()` (refresh programmatically, e.g. from a button).
- **Notes**: touch events with the same lessons as `<bc-layout>`'s swipes (a non-passive `touchmove` only once the pull
  is decided, `overscroll-behavior-y: contain` to stop the browser's own pull-to-refresh in Chrome on Android). Only
  touch; a mouse user gets nothing, so pages need a visible refresh button as well (the accessible path).

### 4.8 `<bc-system-bar>`

A device or window chrome bar for mockups, screenshots and prototypes: the macOS window bar (traffic lights and title),
a Windows title bar (minimize/maximize/close), an iOS or Android status bar (time, signal, Wi-Fi, battery).

- **Props**: `battery` (Number, %), `buttons` (Boolean, window buttons; `buttons-interactive` to emit them),
  `dark` (Boolean, light/dark style independent of the app theme), `height`, `platform` (`'macos'` | `'windows'` |
  `'ios'` | `'android'`), `signal` (Number 0-4), `time` (String; default the current time, kept up to date), `title`,
  `wifi` (Boolean).
- **Slots**: `default` (the middle, replacing the title), `left`, `right`.
- **Events**: `close`, `minimize`, `maximize` (window platforms, with `buttons-interactive`).
- **Notes**: drawn with CSS and MDI icons, no platform artwork. Combines with `<bc-card>` for a "window" or a phone
  frame (a `<bc-device-frame>` could follow). Decorative for screen readers unless the buttons are interactive.

### 4.9 `<bc-editor>` without Quill

`bc-editor` is out only temporarily; it comes back without Quill as a dependency (Quill brings its own CSS, an old
release cycle and about 200 kB). Keep its current API (`v-model:value` as HTML, `placeholder`, `height`, `toolbars`,
`tools-color`, `tools-color-active`, `disabled`, `inert`) so existing code keeps working.

- **Approach**: a `contenteditable` element with the Selection/Range APIs and a small own command layer for the
  formats (bold, italic, underline, strike, headings, lists, quote, code, links, alignment, clear formatting);
  `document.execCommand` is deprecated and inconsistent, so it is used only where no alternative exists (undo history
  needs a small own stack then). Pasted and emitted HTML goes through an allowlist sanitizer (tags and attributes the
  toolbar can produce, `href`s without `javascript:`).
- **More props**: `formats` (Array: the allowed formats, which also limits pasting), `max-length` (Number, characters,
  with a counter), `output` (`'html'` | `'text'` | `'markdown'`), `readonly`, `spellcheck`.
- **Slots**: `toolbar` (custom toolbar, given the commands and their active states), `toolbar-start`, `toolbar-end`,
  `footer`.
- **Events**: `update:value`, `change` (on blur), `focus`, `blur`, `selection-change` (active formats), `paste`
  (cancelable).
- **Methods**: `focus()`, `blur()`, `exec(command, value)`, `getText()`, `getHTML()`, `insertHTML(html)` (sanitized),
  `undo()`, `redo()`, `clear()`.
- **Accessibility**: the area `role="textbox"` with `aria-multiline`, named by the label; the toolbar `role="toolbar"`
  with a roving tabindex and `aria-pressed` buttons; keyboard shortcuts (Ctrl/⌘+B, I, U, K, Z, Shift+Z) shown in the
  button titles.
- **Alternative**: if a full rich-text model (tables, collaborative editing, mentions) is ever needed, a headless
  editor such as Tiptap/ProseMirror as an optional peer dependency; for the formats above the own layer is smaller.
