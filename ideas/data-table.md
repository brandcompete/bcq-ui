# Idea: upcoming `<bc-data-table>` features

Status: **ideas, nothing started**. Next: server-side mode. How the table works today: the `<bc-data-table>` notes in `docs/architecture/components/data-table.md`.

Things to keep in mind for every feature below:

- The row markup exists three times in the template (paginated rows, virtual rows, the hidden measuring grid); keep
  them in sync.
- Virtual scrolling gives `RecycleScroller` a fixed row height (`item-size`), or with `expandable-rows` per-row sizes
  (`size-field`, `scrollerRows`) measured from the detail panels; rows differing in height otherwise only work in
  paginated mode.
- Column widths come from the hidden `max-content` measuring grid (`measuredColumnWidths`, `minmax(<w>px, <w>fr)`
  tracks) or from `v-model:column-widths` (plain `<w>px` tracks); the rows read them from `--bc-data-table-grid-columns`.

## Larger features

### Server-side mode

The parent loads the rows from an API page by page instead of passing all of them.

- A `total-rows` prop (the pager and the range label use it instead of `rows.length`).
- Events for page, items-per-page, sort, search and column filter changes (search and text filters debounced), so the
  parent can request the matching page; `items` then holds only the current page.
- The table must not sort, filter or slice the rows itself in this mode.
- A `loading` prop fits well here (see below).
- Open question: virtual scrolling with remote data (load blocks of rows as the user scrolls) or pagination only.

## Smaller additions

- **Row expansion extras**: an expand-all button in the header, animating the opening.
- **Sticky columns extras**: sticky columns on the right (e.g. actions), `sticky: true` per header.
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
