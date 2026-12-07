# Idea: upcoming `<bc-data-table>` features

Status: **ideas, nothing started** (notes from 2026-12-01; column filters added 2026-12-07). Suggested order: server-side mode first, then row expansion or
column resizing, depending on what users ask for.

## Already done (bcq-ui 3.2.0)

Virtual scrolling (`vue-virtual-scroller`, `row-height`), pagination (`paginated-rows`, `v-model:page`,
`v-model:items-per-page`, `pager-props`; `bc-pager` got `visible-pages` + `ellipsis`), selectable rows
(`selectable-rows`, `v-model:selected`, `item-key`, `getSelectedRows()`), `color`/`variant`, per-column sorting
(`sortType`, `sort`), search limited to visible columns (`searchable: false` per header), scrollbars kept in view on
wide tables, `visible-columns` no longer mutated. How it all works: the `<bc-data-table>` notes in `CLAUDE.md`.

Things to keep in mind for every feature below:

- The row markup exists three times in the template (paginated rows, virtual rows, the hidden measuring grid); keep
  them in sync.
- Virtual scrolling needs one fixed row height (`RecycleScroller` with `item-size`); anything that makes rows differ
  in height only works in paginated mode, or needs `DynamicScroller`.
- Column widths come from the hidden `max-content` measuring grid (`columnWidths`, `minmax(<w>px, <w>fr)` tracks).

## Larger features

### 1. Server-side mode

The parent loads the rows from an API page by page instead of passing all of them.

- A `total-rows` prop (the pager and the range label use it instead of `rows.length`).
- Events for page, items-per-page, sort and search changes (search debounced), so the parent can request the matching
  page; `items` then holds only the current page.
- The table must not sort, filter or slice the rows itself in this mode.
- A `loading` prop fits well here (see below).
- Open question: virtual scrolling with remote data (load blocks of rows as the user scrolls) or pagination only.

### 2. Row expansion

An `expanded` slot that shows a detail panel under a row (e.g. via a chevron cell, like the checkbox column).

- Easy in paginated mode (rows already have a `min-height`, not a fixed height).
- With virtual scrolling, rows can't simply grow: needs `DynamicScroller` (measured row heights) or an expanded row
  rendered as an extra item of its own height.

### 3. Column resizing

Drag a header's right edge to resize its column.

- A manual width replaces the measured one in `columnWidths` (plain `<w>px` track instead of `minmax`).
- Possibly a `v-model:column-widths` so the parent can persist the widths.

### 4. Drag-and-drop column reordering

The remaining `@todo` in `data-table.vue`.

- Pairs with `visible-columns`, e.g. a `v-model:column-order` (array of header `value`s); `columns` would follow
  that order.
- Could also be done in the visible-columns context menu (reorder the list) instead of dragging the headers.

### 5. Sticky first column(s)

Keep the first column(s) (e.g. name, or the checkbox column) visible while scrolling sideways, useful for wide
tables like `data-table-02.json`.

- `position: sticky; left: 0` on those cells in the header and the rows, with a background (needs a theme-aware
  CSS variable, like `--data-table-row-selected`).
- A prop such as `sticky-columns="1"`.

### 6. Column filters

An input under each column header that filters only that column (added 2026-12-07). Different from the existing
`searchable`: global search answers "where is *Müller*?" (one text, any visible column, imprecise: "2024" matches a
date, an order number or an amount), column filters answer "which rows meet these conditions?" (status = open, country
= DE, amount > 1000), typical for admin, reporting and back-office tables. The two combine: a row must match the global
search and every active column filter.

- A `filterable` option per header with a filter type, each with a fitting input:
  - `text`: contains (or starts with), a `bc-text-field`;
  - `number`: min/max (or a comparison), two number fields;
  - `date`: a range, `bc-date-picker` with `range`;
  - `select`: the column's distinct values in a `bc-dropdown` (multi-select), for columns with few values (status,
    country);
  - `boolean`: yes / no / any.
- A filter row under the header grid, using the same `grid-template-columns` so it lines up (and the same horizontal
  scrolling as the header: it mirrors the rows' `scrollLeft`); probably part of the header (fixed) and, like the
  header, outside the measuring grid (the filter inputs shouldn't widen the columns).
- `v-model:filters` (e.g. `{ status: ['open'], amount: { min: 1000 } }`, keyed by header `value`), so filters can be
  saved or prefilled; filters of hidden columns (`visible-columns`) stay but don't apply (or are cleared: to decide).
- A custom `filter` function per header (`(value, filter, item) => boolean`), like the existing custom `sort`.
- Filtering runs before sorting and paging; the page goes back to 0 when the filters change; "select all" of
  `selectable-rows` covers the filtered rows, as it does for the search.
- Server-side mode (1.): the table doesn't filter, it emits the filters (debounced for text) for the parent to load the
  matching rows.
- Open questions: a filter row always visible vs a filter icon per header opening a `bc-popover` (saves space on wide
  tables); a "clear all filters" button; showing which columns are filtered (an icon or color in the header).

## Smaller additions

- **Selection extras**: shift-click to select a range of rows, and a single-select mode, e.g.
  `selectable-rows="single"` (would change `selectable-rows` from Boolean to Boolean | String). Both build on the
  existing selection code (`selectedKeys`, `setRowSelected()`).
- **`loading` prop**: skeleton rows or an overlay while data loads.
- **`empty` slot**: to replace the "No matching records found..." text.
- **Footer totals**: sum, average or count per column, e.g. an `aggregate` option on the headers.
- **Keyboard navigation**: arrow keys between rows, space to select; needs a focused-row state and `tabindex`, and
  scrolling the focused row into view (`RecycleScroller.scrollToItem()`).
- **CSV export**: of the visible or selected rows, as a method like `getSelectedRows()`, e.g. `exportCsv()`.
