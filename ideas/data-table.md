# Idea: upcoming `<bc-data-table>` features

Status: **ideas, nothing started**. Suggested order: server-side mode first, then row expansion or sticky columns,
depending on what users ask for. How the table works today: the `<bc-data-table>` notes in `CLAUDE.md`.

Things to keep in mind for every feature below:

- The row markup exists three times in the template (paginated rows, virtual rows, the hidden measuring grid); keep
  them in sync.
- Virtual scrolling needs one fixed row height (`RecycleScroller` with `item-size`); anything that makes rows differ
  in height only works in paginated mode, or needs `DynamicScroller`.
- Column widths come from the hidden `max-content` measuring grid (`measuredColumnWidths`, `minmax(<w>px, <w>fr)`
  tracks) or from `v-model:column-widths` (plain `<w>px` tracks); the rows read them from `--bc-data-table-grid-columns`.

## Larger features

### 1. Server-side mode

The parent loads the rows from an API page by page instead of passing all of them.

- A `total-rows` prop (the pager and the range label use it instead of `rows.length`).
- Events for page, items-per-page, sort, search and column filter changes (search and text filters debounced), so the
  parent can request the matching page; `items` then holds only the current page.
- The table must not sort, filter or slice the rows itself in this mode.
- A `loading` prop fits well here (see below).
- Open question: virtual scrolling with remote data (load blocks of rows as the user scrolls) or pagination only.

### 2. Row expansion

An `expanded` slot that shows a detail panel under a row (e.g. via a chevron cell, like the checkbox column).

- Easy in paginated mode (rows already have a `min-height`, not a fixed height).
- With virtual scrolling, rows can't simply grow: needs `DynamicScroller` (measured row heights) or an expanded row
  rendered as an extra item of its own height.

### 3. Sticky first column(s)

Keep the first column(s) (e.g. name, or the checkbox column) visible while scrolling sideways, useful for wide
tables like `data-table-02.json`.

- `position: sticky; left: 0` on those cells in the header and the rows, with a background (needs a theme-aware
  CSS variable, like `--data-table-row-selected`).
- A prop such as `sticky-columns="1"`.
- Pairs with pinning columns for reordering (see below): sticky columns shouldn't be draggable.

## Smaller additions

- **Selection extras**: shift-click to select a range of rows, and a single-select mode, e.g.
  `selectable-rows="single"` (would change `selectable-rows` from Boolean to Boolean | String). Both build on the
  existing selection code (`selectedKeys`, `setRowSelected()`).
- **`loading` prop**: skeleton rows or an overlay while data loads.
- **`empty` slot**: to replace the "No matching records found..." text.
- **Footer totals**: sum, average or count per column, e.g. an `aggregate` option on the headers.
- **Keyboard navigation**: arrow keys between rows, space to select; needs a focused-row state and `tabindex`, and
  scrolling the focused row into view (`RecycleScroller.scrollToItem()`).
- **Keyboard access to the headers**: the header cells aren't focusable, so sorting and column reordering need a mouse;
  e.g. Enter to sort and Alt+Left/Right to move a focused column.
- **Column resizing extras**: a `width` per header in the headers themselves, Escape to cancel a drag, RTL.
- **Column reordering extras**: pinning columns (`reorderable: false` per header), reordering in the visible columns
  menu.
- **CSV export**: of the visible or selected rows, as a method like `getSelectedRows()`, e.g. `exportCsv()`.
