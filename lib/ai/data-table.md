# Data Table (`bc-data-table`)

Docs: https://bcq-ui.brandcompete.com/ui/data-table/

`bc-data-table` shows large datasets with sorting, search, column filters, row selection and expandable details. Only the rows in view are rendered, so tens of thousands stay fast; `paginated-rows` shows them page by page instead. In **server-side mode** (`load`) your API does the searching, filtering and sorting, and the table requests only the rows it shows, with pagination or while scrolling. Columns can be resized, reordered, hidden and pinned, and slots fill cells with your own content. Virtual scrolling needs `RecycleScroller` from `vue-virtual-scroller`, which projects made with [create becquerel](https://bcq-ui.brandcompete.com/getting-started/quick-start/) already register.

## `<bc-data-table>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:column-order` | Array |  | [] | The columns' order, as header `value`s, e.g. `['lastName', 'firstName', 'age']`; set by dragging the headers (if `reorderable-columns` is enabled), and a new array listing every header (hidden ones included) is emitted on each drop. Headers it doesn't list follow in the order of `headers`; the `headers` array itself is never modified. Pass it back in to persist the order |
| `v-model:column-widths` | Object |  | {} | Fixed column widths in `px`, keyed by header `value`, e.g. `{ firstName: 180, age: 80 }`; set by dragging the header edges (if `resizable-columns` is enabled), and a new object is emitted when a drag ends. Columns without one get their measured width and share the remaining space. Pass it back in to persist the widths |
| `v-model:expanded` | Array |  | [] | Expanded items (if `expandable-rows` is enabled), matched like `v-model:selected`: by `item-key`, else by the item objects themselves |
| `v-model:filters` | Object |  | {} | Column filters (if `filterable` is enabled), keyed by header `value`: a string for `text` columns, `{ min, max }` (either may be left out) for `number` columns, an array of the checked values for `select` columns, `[start, end]` (ISO dates) for `date` columns, `true` or `false` for `boolean` columns, e.g. `{ firstName: 'jo', age: { min: 30 }, gender: ['female'] }`. Filters of hidden columns are kept, but don't apply. A new object is emitted on every change |
| `v-model:items-per-page` | Number |  | 10 | Rows per page (if `paginated-rows` is enabled) |
| `v-model:page` | Number |  | 0 | Current page, zero-based (if `paginated-rows` is enabled) |
| `v-model:selected` | Array |  | [] | Selected items (if `selectable-rows` is enabled), in the order of `items`. The items aren't modified |
| `v-model:visible-columns` | Array |  | [] | Array of default visible columns if data sets are large |
| `aggregate-labels` | Object |  | {} | Labels in the totals row (headers with `aggregate`), merged over `{ sum: 'Sum', avg: 'Avg', min: 'Min', max: 'Max', count: 'Count' }` |
| `animated` | Boolean |  | true | Opening and closing a detail panel (if `expandable-rows` is enabled) is animated; never with `prefers-reduced-motion` |
| `clickable-rows` | Boolean |  | false | Sets the rows cursor to `pointer`; with `keyboard-navigation`, Enter on a focused row emits `row-click` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), applied to the [pager](https://bcq-ui.brandcompete.com/ui/pager/) buttons (if `paginated-rows` is enabled) and the column filters' `boolean` buttons and `date` pickers (if `filterable` is enabled) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `expandable-rows` | Boolean |  | false | Adds a column of chevron buttons that open a detail panel under the row, filled by the `expanded` slot. The panel is as wide as the visible table and stays in view while scrolling sideways. Works with pagination and with virtual scrolling (the panels' heights are measured) |
| `expand-all-label` | String |  | 'Toggle the details of all rows' | `aria-label` of the header button opening or closing every row (not shown with `single-expand`) |
| `expand-icon` | String |  | 'chevron-right' | Icon of the expand buttons, turned down while the row is open |
| `expand-on-click` | Boolean |  | false | Clicking a row also opens or closes its detail panel |
| `expand-row-label` | String |  | 'Toggle row details' | Accessible name of the expand buttons and their column |
| `filterable` | Boolean |  | false | Shows a filter under every column header's label and sort icon. A row must match every filter (and the search, if `searchable`); the filters apply before sorting and paging. Per header, `filterType` (`'text'`, the default: contains, case-insensitive; `'number'`: min/max; `'select'`: a list of the column's values, or of `filterItems`; `'date'`: a [date picker](https://bcq-ui.brandcompete.com/forms/date-picker/) range, matching the date as written at the start of a cell, e.g. 2015-08-03 for `'2015-08-03T11:36:29 -03:00'`; `'boolean'`: any/yes/no, reading `true`, `1`, `'yes'`, `'on'` as yes and `false`, `0`, `'no'`, `'off'` as no; empty cells match neither), a custom `filter` function or `filterable: false` can be set (check the code samples above) |
| `filter-date-picker-props` | Object |  | {} | Props passed to the [date pickers](https://bcq-ui.brandcompete.com/forms/date-picker/) of the `date` column filters, e.g. `{ locale: 'de-DE' }` |
| `filter-labels` | Object |  | {} | Texts of the column filters (if `filterable` is enabled), merged over `{ text: 'Filter...', min: 'Min', max: 'Max', all: 'All', selected: '{count} selected', date: 'Date range', any: 'Any', yes: 'Yes', no: 'No' }` |
| `filter-select-icon` | String |  | 'chevron-down' | Icon of the `select` column filters (if `filterable` is enabled) |
| `headers` | Array |  | [] | Headers array (check the code samples above) |
| `headers-font-size` | String |  | 'sm' | Headers font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `headers-font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `headers-uppercase` | Boolean |  | true | Sets the headers to uppercase |
| `height` | String |  | undefined | CSS `height` of the scrollable rows area, in any suitable unit. Without it the rows scroll with the page (still virtualized). Ignored if `paginated-rows` is enabled: the page's rows are shown without scrolling |
| `hoverable` | Boolean |  | false | Rows change style on hover |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `item-key` | String |  | undefined | Item property that identifies a row (e.g. `'id'`), so the selection survives reloading `items`. Without it, rows are identified by the item objects themselves |
| `items` | Array |  | [] | Row items, (check the code samples above) |
| `items-font-size` | String |  | 'sm' | Items font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `items-per-page-label` | String |  | 'Rows per page' | Label of the rows per page dropdown (if `paginated-rows` is enabled) |
| `items-per-page-options` | Array |  | [10, 25, 50, 100] | Options of the rows per page dropdown (if `paginated-rows` is enabled). An empty array hides the dropdown |
| `keyboard-navigation` | Boolean |  | true | Rows that can be clicked, selected or expanded are reachable with the Tab key: the up and down arrows, Page Up/Down, Home and End move between them, Space selects (Shift+Space a range), Enter clicks, the right and left arrows open and close the detail panel |
| `load` | Function |  | undefined | Server-side mode: loads the rows in parts instead of `items`: the current page with `paginated-rows`, otherwise blocks of `load-block-size` rows as they are scrolled into view (placeholder rows until they arrive; `total` is required). `(query, { signal }) => Promise<{ items, total }>`, with `query`: `{ page, itemsPerPage, sort: { key, direction } \| null, search, filters }`. Called on every change (typing is debounced); the table doesn't search, filter or sort the rows itself. `signal` aborts a request that a newer one replaces. Set `item-key` to keep the selection across pages and queries, and `filterItems` for `select` filters. The header checkbox and `exportCsv()` cover the loaded rows; `aggregate` columns show the answer's optional `totals` (`{ headerValue: value }`) |
| `load-block-size` | Number |  | 50 | Rows per request of `load` with virtual scrolling (the query's `itemsPerPage`); not more than the server returns at once |
| `load-error-label` | String |  | 'The rows could not be loaded.' | Message under the rows when `load` fails; the rows shown before stay |
| `loading` | Boolean |  | false | Covers the rows with a [loading overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/), or shows placeholder rows if there are none yet; the header stays usable |
| `loading-label` | String |  | 'Loading' | Text for screen readers while `loading` |
| `max-column-width` | Number |  | 320 | Widest width in `px` a column gets from its content before the text wraps (if `wrap-text` is enabled). Columns still grow to fill the table, custom cells (slots) aren't limited, and a header's `maxWidth` overrides it |
| `min-column-width` | Number |  | 48 | Narrowest width in `px` a column can be resized to (if `resizable-columns` is enabled) |
| `moved-column-label` | String |  | '{label}: column {position} of {total}' | Read by screen readers after moving a column with the keyboard or in the visible columns menu |
| `move-down-label` | String |  | 'Move {label} down' | `aria-label` of the visible columns menu's down buttons (if `reorderable-columns` is enabled) |
| `move-up-label` | String |  | 'Move {label} up' | `aria-label` of the visible columns menu's up buttons (if `reorderable-columns` is enabled) |
| `no-matching-records-found-label` | String |  | 'No matching records found...' | Label to display if search/filtering yielded no results (also in an empty `select` column filter) |
| `padding` | Array |  | ['p-1'] | Cell `padding`, as specified in the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `page-info-label` | String |  | '{from}-{to} of {total}' | Rows range label next to the pager (if `paginated-rows` is enabled) |
| `paginated-rows` | Boolean |  | false | Show the rows page by page with a [pager](https://bcq-ui.brandcompete.com/ui/pager/) instead of virtual scrolling |
| `pager-props` | Object |  | {} | Props passed to the [pager](https://bcq-ui.brandcompete.com/ui/pager/), merged over `{ align: 'right', color, variant, size: items-font-size, visiblePages: 7, ellipsis: true }` |
| `reorderable-columns` | Boolean |  | false | Drag a column header sideways to move the column; a line shows where it will be dropped, and near the table's edges a wide table scrolls. A short press is still a click (sorting, if `sortable`), and the filters and resize handles don't start a drag. Escape cancels a drag; Alt with the left and right arrows moves a focused header. Per header, `reorderable: false` pins the column: it keeps its place and others can't be moved past it. The order is in `v-model:column-order`; the visible columns menu (`toggle-columns`) follows it and gets up and down buttons |
| `resizable-columns` | Boolean |  | false | Every column header gets a handle on its right edge: drag it to resize the column, or focus it and use the arrow keys (10px, 50px with Shift); double-clicking it restores the measured width, Escape cancels a drag. Content that doesn't fit is clipped. Per header, `resizable: false` leaves the column out. The widths are in `v-model:column-widths` |
| `resize-column-label` | String |  | 'Resize column {label}' | `aria-label` of the resize handles (if `resizable-columns` is enabled); `{label}` is replaced with the header's label |
| `retry-label` | String |  | 'Try again' | Label of the button that repeats a failed `load` |
| `row-height` | Number |  | undefined | Fixed row height in `px` for every row; cells don't wrap then, even with `wrap-text` |
| `searchable` | Boolean |  | false | Enable row search/filtering. Only the visible columns are searched, minus headers with `searchable: false` |
| `selectable-rows` | Boolean \| String |  | false | Adds a [checkbox](https://bcq-ui.brandcompete.com/forms/checkbox/) column for selecting rows: `true` or `'multiple'`, or `'single'` for one row at a time. With several, Shift+click selects a range, dragging the mouse over the checkboxes selects the rows passed (Escape cancels), and the header checkbox (de)selects all rows matching the search and the column filters, on all pages |
| `select-all-label` | String |  | 'Select all rows' | `aria-label` of the header checkbox (if `selectable-rows` is enabled) |
| `select-row-label` | String |  | 'Select row {row}' | `aria-label` of the row checkboxes (if `selectable-rows` is enabled); `{row}` becomes the row's number |
| `searchable-icon` | String |  | 'filter' | Search/filter input icon (if `searchable` is enabled) |
| `searchable-label` | String |  | 'Filter Rows...' | Search/filter input label (if `searchable` is enabled) |
| `search-input-align` | String |  | 'left' | Search/filter input alignment (if `searchable` is enabled), one of `'left'` or `'right'` |
| `search-input-clearable` | Boolean |  | true | Clearable search/filter input (if `searchable` is enabled) |
| `search-input-grid-span` | Number |  | 4 | Search/filter input grid span if `searchable` is enabled (possible value: `1-12`) |
| `single-expand` | Boolean |  | false | Only one row is open at a time: opening a row closes the others |
| `sortable` | Boolean |  | false | Enable row sorting by clicking a header, or with Enter on a focused one. Per header, `sortType` (`'auto'`, `'number'`, `'date'`, `'string'`) or a `sort` compare function can be set (check the code samples above). Empty values always sort last |
| `sticky-columns` | Number |  | 0 | How many leading columns stay visible while scrolling sideways; the expand and selection columns stick with them. The last sticky column casts a shadow once the rows are scrolled. Single columns stick with `sticky: true` on their header, or `sticky: 'right'` to the right edge (e.g. a column with actions). Sticky columns can't be reordered, and other columns can't be moved past them. Their background is `--data-table-sticky-background` (light) and `--data-table-sticky-background-dark` in `variables.css`, the card background by default: set it to the table's surroundings |
| `storage-key` | String |  | undefined | A `localStorage` key keeping the visible columns (if `toggle-columns` is enabled): read on mounting (emitting `update:visibleColumns` when they differ from `visible-columns`, which is the default until something is stored) and written whenever a column is shown or hidden in the menu. Give every table its own key, e.g. `'orders-table'`; tables with the same key share the choice |
| `toggle-columns` | Boolean |  | false | Right-clicking the headers (or the context menu key) opens a [popover](https://bcq-ui.brandcompete.com/ui/popover/) with a checkbox per column, to show or hide columns. Used in conjunction with `v-model:visible-columns` |
| `visible-columns-context-menu-height` | String |  | '236px' | CSS `max-height` of the visible columns menu (if `toggle-columns` is enabled); longer lists scroll |
| `visible-columns-context-menu-width` | String |  | '300px' | CSS `width` of the visible columns menu (if `toggle-columns` is enabled) |
| `visible-columns-context-menu-z-index` | Number |  | 1100 | CSS `z-index` of the visible columns menu (if `toggle-columns` is enabled). The menu is teleported to `.bc-app`, so it must be above a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) (1000) holding the table |
| `visible-columns-label` | String |  | 'Visible columns' | `aria-label` of the visible columns menu (if `toggle-columns` is enabled) |
| `unselectable-rows` | Boolean |  | false | Apply the `select-none` [utility CSS class](https://bcq-ui.brandcompete.com/content/utility-css-classes/) to the rows |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, applied to the [pager](https://bcq-ui.brandcompete.com/ui/pager/) buttons (if `paginated-rows` is enabled) and the column filters' `boolean` buttons (if `filterable` is enabled) |
| `wrap-text` | Boolean |  | true | Long texts wrap (see `max-column-width`) and rows are as high as their content. With virtual scrolling the rows are measured while scrolling; `false` keeps every row at one height and cuts long texts, the fastest option for very large tables |
| `x-align` | String |  | 'left' | Global horizontal alignment, one of `'left'`, `'center'` or `'right'` |
| `y-align` | String |  | 'center' | Global vertical alignment, one of `'start'`, `'center'` or `'end'` |
| `zebra-rows` | Boolean |  | false | Apply zebra styling to rows |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visibleColumns` | Array | Emitted on updating the `v-model:visible-columns` |
| `update:page` | Number | Emitted on changing the page (if `paginated-rows` is enabled) |
| `update:itemsPerPage` | Number | Emitted on changing the rows per page (if `paginated-rows` is enabled) |
| `update:columnOrder` | Array | Emitted on updating the `v-model:column-order`: when a column is dropped at a new place |
| `update:columnWidths` | Object | Emitted on updating the `v-model:column-widths`: when a resize drag ends, on each arrow key and on restoring a width |
| `update:filters` | Object | Emitted on updating the `v-model:filters` (if `filterable` is enabled) |
| `update:expanded` | Array | Emitted on opening or closing a row's detail panel (if `expandable-rows` is enabled) |
| `update:selected` | Array | Emitted on changing the selected rows (if `selectable-rows` is enabled) |
| `load-error` | Error | Emitted when `load` throws, rejects or resolves without an `items` array |
| `row-click` | Object | Emitted on row `click` |
| `row-dblclick` | Object | Emitted on row `dblclick` |

### Slots

| Slot | Description |
| --- | --- |
| `header` | Header slot |
| `footer` | Footer slot |
| `empty` | Replaces the `no-matching-records-found-label` text when there are no rows to show |
| `expanded` | The detail panel of an expanded row (if `expandable-rows` is enabled). Slot props: `{ item, index }`, `index` being the item's position in `items` |
| `custom slots` | Check demos and code samples for custom slots |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapseRows()` | - | Closes every detail panel and emits `update:expanded`. Call it through a template ref |
| `setAllRowsExpanded(expanded)` | - | Opens (`true`) or closes (`false`) every row matching the search and the filters, on all pages, and emits `update:expanded`. Call it through a template ref |
| `reload()` | Promise | Loads the current page, or the rows in view, again (if `load` is set), e.g. after changing a row on the server. Call it through a template ref |
| `exportCsv(options)` | String | Downloads the visible columns of the rows matching the search and the filters (all pages, as sorted) as a CSV file and returns its text. Options: `{ fileName: 'table.csv', delimiter: ',', selected: false, download: true, escapeFormulas: true }`; `selected` exports only the selected rows, `escapeFormulas` puts a `'` before texts a spreadsheet would run as a formula. A header's `exportValue(value, item)` sets what is written for its cells. Call it through a template ref |
| `setRowExpanded(item, expanded)` | - | Opens (`true`) or closes (`false`) an item's detail panel and emits `update:expanded`; with `single-expand`, opening closes the others. Call it through a template ref |
| `clearFilters()` | - | Removes every column filter, also those of hidden columns, and emits `update:filters` with `{}`. Call it through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.dataTable.clearFilters()` |
| `resetColumnOrder()` | - | Puts the columns back in the order of `headers` and emits `update:columnOrder` with `[]`. Call it through a template ref |
| `resetColumnWidths()` | - | Gives every column its measured width again and emits `update:columnWidths` with `{}`. Call it through a template ref |
| `getSelectedRows()` | Array | Returns a new array of the selected items (if `selectable-rows` is enabled), in the order of `items`: the original item objects, not reactive copies. Call it through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.dataTable.getSelectedRows()` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-data-table
      v-model:selected="selected"
      v-model:expanded="expanded"
      :headers="headers"
      :items="items"
      item-key="id"
      height="400px"
      :sticky-columns="1"
      expandable-rows
      filterable
      hoverable
      reorderable-columns
      resizable-columns
      searchable
      selectable-rows
      sortable
      zebra-rows>
      <!-- the detail panel under an expanded row -->
      <template v-slot:expanded="{ item }">
        <bc-container :class="['px-3', 'py-2', 'text-sm']">
          <strong>{{ item.name }}</strong> works remotely: {{ item.remote ? 'yes' : 'no' }}. Contact: {{ item.email }}, {{ item.city }}.
        </bc-container>
      </template>
    </bc-data-table>
    <p :class="['mt-4', 'opacity-70']">{{ selected.length }} selected, {{ expanded.length }} expanded</p>
  </bc-container>
</template>
<script>
const FIRST_NAMES = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara', 'Dennis', 'Frances', 'Ken', 'Radia']
const LAST_NAMES = ['Lovelace', 'Hopper', 'Torvalds', 'Hamilton', 'Turing', 'Liskov', 'Ritchie', 'Allen', 'Thompson', 'Perlman']
const TEAMS = ['Design', 'Frontend', 'Backend', 'Platform']
const NOTES = ['Joined from the support team.', 'Leads the weekly planning.', 'Prefers written feedback and longer review cycles.', 'Mentors two new colleagues.']
const CITIES = ['Berlin', 'Lisbon', 'Sofia', 'Toronto', 'Osaka']

export default {
  name: 'PageExample',
  data () {
    return {
      selected: [],
      expanded: [],
      headers: [
        { value: 'name', label: 'Name' },
        { value: 'team', label: 'Team', filterType: 'select' },
        // aggregate: the average is shown in a totals row
        { value: 'age', label: 'Age', filterType: 'number', aggregate: 'avg' },
        // long texts wrap at max-column-width, or at the header's own maxWidth
        { value: 'notes', label: 'Notes', maxWidth: 260 },
        { value: 'joined', label: 'Joined', filterType: 'date', sortType: 'date' },
        { value: 'remote', label: 'Remote', filterType: 'boolean' },
        { value: 'email', label: 'Email' },
        { value: 'city', label: 'City', filterType: 'select' }
      ],
      // 1000 generated rows: the table only renders the visible ones
      items: Array.from({ length: 1000 }, (item, index) => ({
        id: index + 1,
        name: `${FIRST_NAMES[index % 10]} ${LAST_NAMES[(index * 7) % 10]}`,
        team: TEAMS[index % 4],
        age: 20 + (index * 13) % 45,
        joined: `20${10 + index % 16}-${String(1 + index % 12).padStart(2, '0')}-${String(1 + index % 28).padStart(2, '0')}`,
        notes: NOTES.slice(0, 1 + index % NOTES.length).join(' '),
        remote: index % 3 === 0,
        email: `${FIRST_NAMES[index % 10].toLowerCase()}.${LAST_NAMES[(index * 7) % 10].toLowerCase()}@example.com`,
        city: CITIES[index % 5]
      }))
    }
  }
}
</script>
```
