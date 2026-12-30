# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02, section 4 from 2026-12-11, section 6 from 2026-12-30). Only open items: done ones are removed (the
release notes list them).

Picked to fill the gaps users notice first. Most of these can be assembled from existing components.

All of them follow the usual conventions (see `AGENTS.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 4. Proposals from 2026-12-11

Collected on 2026-12-11; what is left are the editor's follow-ups.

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

## 5. Follow-ups for existing components

### 5.1 `<bc-layout>`: a push mode for the sidebars

Noted on 2026-12-21. Today a sidebar either squeezes the content (the default: the content margins animate) or
floats over it (`floating-sidebars`). The third common mode, **push** (Foundation's off-canvas, Semantic UI, Material's
"push drawer"), keeps the content's width and slides it sideways by the sidebar's width: to the right when the left
sidebar opens, to the left for the right one.

- **Decision (2026-12-21)**: not built yet; only once there is a real use (e.g. tablets in the HR demo app,
  `ideas/hr-backoffice-app.md`) or a request.
- **Why**: no reflow of the content (text, charts, tables) on every toggle, and a `translateX` instead of animated
  margins, as the sidebars themselves already slide (`sidebarTransform()`, see
  `docs/architecture/components/layout.md`); the dragged width (`sidebarWidth()`) would drive the content's transform
  in touch drags.
- **Against**: on desktops it pushes the content's far edge off-screen (worse than squeezing), and phones are served
  by the overlay mode.
- **API**: a `sidebars-mode` prop (`'squeeze' | 'push' | 'overlay'`), with `floating-sidebars` kept as an alias of
  `'overlay'` rather than a second boolean (no rules for both set).
- **Accessibility**: while pushed, the visible part of the content is `inert` and a click on it closes the sidebar,
  as the floating blocker does.

## 6. Proposals from 2026-12-30

Names and APIs are suggestions, nothing is decided or built. Suggested order: `<bc-sortable>`, `<bc-kanban>` on top of
it, then `<bc-event-calendar>`; `<bc-description-list>` is a quick one in between.

### 6.1 `<bc-sortable>`

Reorders any list by dragging, also between lists.

```html
<bc-sortable v-model:items="tasks" item-key="id" group="tasks" handle>
  <template #item="{ item, index, dragging }">...</template>
</bc-sortable>
```

- **Props**: `items` (`v-model:items`, a new array on every drop, the app's own is never mutated), `item-key`,
  `direction` (`'vertical' | 'horizontal' | 'grid'`), `group` (lists with the same name exchange items), `handle` (drag
  by a handle instead of the whole item), `can-drag(item)`, `can-drop(item, target)`, `disabled`, `inert`, `labels`.
- **Events**: `update:items`, `move` (`{ item, from, to, fromIndex, toIndex }`, once per drop: what the app saves).
- **Pointer events**, not HTML5 drag and drop (no touch support). `<bc-pedalboard>` (reordering units) and
  `<bc-data-table>` (moving columns) already have drag code of their own: look there first, and share what fits.
- **Touch**: a long press starts the drag (scrolling must keep working), at once with `handle`; the container scrolls
  when dragging near its edge.
- **Keyboard**: Space picks up, arrows move, Space drops, Escape puts it back; each step announced in a live region
  (`labels`).
- **Open**: a component only, or also a `v-sortable` directive for markup that can't be wrapped (table rows).

### 6.2 `<bc-kanban>`

Columns of cards, built on `<bc-sortable>` (e.g. the candidate pipeline in `ideas/hr-backoffice-app.md`).

```html
<bc-kanban v-model:items="candidates" :columns="stages" column-key="stage" @move="save">
  <template #card="{ item }">...</template>
</bc-kanban>
```

- **Data**: one flat `items` array, each item naming its column in `column-key`; `columns` is
  `[{ value, title, color, icon, limit }]`. The order inside a column is the array's order.
- **Props**: `columns`, `column-key`, `item-key`, `columns-movable` (with `v-model:columns`), `can-drop(item, column)` (allowed
  transitions), `column-width`, `height` (columns scroll on their own), `v-model:collapsed`, `disabled`, `labels`.
- **Events**: `update:items`, `move` (`{ item, from, to, index }`), `card-click`.
- **Slots**: `card`, `column-header`, `column-footer` (an "add card" button), `empty`.
- **`limit`** (work in progress): shows the count as exceeded, doesn't block; blocking is `can-drop`'s job.
- **Phones**: one column at a time with scroll snapping; the keyboard's Left/Right move a picked-up card to the next
  column.
- **Not in the first version**: swimlanes, virtual scrolling.

### 6.3 `<bc-event-calendar>`

Month, week, day and list views of events; `<bc-calendar>` stays the date picker.

```html
<bc-event-calendar v-model:date="date" v-model:view="view" :events="events" @event-change="save" />
```

- **Data**: `events` is `[{ id, title, start, end, allDay, color, icon, editable }]`, start and end as local ISO strings
  (`'2026-12-30T09:00'`, or a date for all-day ones), as in the date pickers. Alternatively `load({ from, to })`, returning a
  Promise, called for each range shown (the library never fetches itself).
- **Props**: `views` (`['month', 'week', 'day', 'list']`), `first-day-of-week`, `locale`, `min-time` / `max-time`, `slot-minutes`
  (the grid events snap to), `max-events` per day in the month view (then "+3 more" in a `<bc-popover>`), `editable`,
  `week-numbers`, `labels`.
- **Events**: `update:date`, `update:view`, `event-click`, `event-change` (moved or resized, with the old and new times),
  `range-select` (dragged over empty slots: the app opens its form).
- **Slots**: `event`, `toolbar`, `day-header`.
- **Reuse**: `calendar/dates.js` and `utils/dates.js`, no date library; names from `Intl.DateTimeFormat`.
- **The hard parts**: laying out overlapping events side by side, events over several days split into week rows,
  days with 23 or 25 hours (daylight saving), the keyboard in the time grid.
- **In steps**: read-only month and week views first, then dragging and resizing, then the list view. Phones start in
  the day or list view.
- **Not planned**: expanding recurring events (the app passes the occurrences), time zones other than the browser's,
  resource columns (see `<bc-gantt>`).

### 6.4 Others, not sketched yet

**Large**

- **`<bc-gantt>`** / resource timeline: bars per person or task on a time axis (shifts, absences, projects).
- **`<bc-query-builder>`**: nested AND/OR filter rules as JSON, for `<bc-data-table>`'s server-side mode.

**Medium**

- **`<bc-lightbox>`**: fullscreen image gallery with zoom, swipe and thumbnails.
- **`<bc-virtual-list>`**: own virtual scrolling, so `<bc-dropdown>` and `<bc-data-table>` no longer need the app to
  register `RecycleScroller`.
- **`<bc-phone-input>`**: country picker and formatting, with `<bc-flag>` and `v-mask`.
- **`<bc-weekly-hours>`**: opening hours or availability per weekday, several time slots a day.

**Small**

- **`<bc-description-list>`**: label/value pairs of detail pages (`<dl>`), responsive, optionally with copy and inline edit.
- **`<bc-scrollspy>`**: "on this page" navigation highlighting the current section.
- **`<bc-code-block>`**: copy button, line numbers, highlighted lines; the app passes the highlighter.

**For fun**, like the pedalboard: a piano keyboard, a step sequencer, a split-flap board, a scratch card.
