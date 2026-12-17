# Data Table (`bc-data-table`)

Docs: https://bcq-ui.brandcompete.com/ui/data-table/

Becquerel's `bc-data-table` is a flexible component for displaying large datasets in a responsive grid/table layout. It includes built-in sorting, per-column filters and global search, pagination, and column visibility controls, making it easy to explore and manage complex data. It also supports custom column templates for rendering formatted values, badges, icons, actions, or fully custom Vue content, while remaining performant and easy to integrate into data-driven applications.

Rows are virtualized with `vue-virtual-scroller`: only the rows in (and near) the viewport are rendered, so tables with tens of thousands of rows stay fast. Column widths and the row height are measured from the header and a sample of rows, so every row has the same height and cells don't wrap. Like `bc-dropdown`, it requires `RecycleScroller` to be registered globally (see the installation code sample).

Set `paginated-rows` to show the rows page by page instead, with a `bc-pager`, a rows per page dropdown and the current rows range below the table (`v-model:page`, `v-model:items-per-page`).

Set `selectable-rows` to add a checkbox column: `v-model:selected` holds the selected items (the items themselves are never modified), and the header checkbox selects or deselects every row matching the search, on all pages. Set `item-key` to an identifying property (e.g. `'id'`) to keep the selection when `items` is reloaded.

Set `resizable-columns` to resize the columns by dragging the right edge of their headers (or with the arrow keys on a focused edge; a double click restores the measured width). `v-model:column-widths` holds the widths, so they can be saved and passed back in. Set `reorderable-columns` to move columns by dragging their headers sideways; the order is in `v-model:column-order`.

Set `sticky-columns` to keep the first columns in view while scrolling sideways (the selection column sticks with them), and `expandable-rows` to open a detail panel under a row with the `expanded` slot (`v-model:expanded`), with pagination as well as with virtual scrolling.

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
| `clickable-rows` | Boolean |  | false | Sets the rows cursor to `pointer` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), applied to the [pager](https://bcq-ui.brandcompete.com/ui/pager/) buttons (if `paginated-rows` is enabled) and the column filters' `boolean` buttons and `date` pickers (if `filterable` is enabled) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `expandable-rows` | Boolean |  | false | Adds a column of chevron buttons that open a detail panel under the row, filled by the `expanded` slot. The panel is as wide as the visible table and stays in view while scrolling sideways. Works with pagination and with virtual scrolling (the panels' heights are measured) |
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
| `min-column-width` | Number |  | 48 | Narrowest width in `px` a column can be resized to (if `resizable-columns` is enabled) |
| `no-matching-records-found-label` | String |  | 'No matching records found...' | Label to display if search/filtering yielded no results (also in an empty `select` column filter) |
| `padding` | Array |  | ['p-1'] | Cell `padding`, as specified in the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `page-info-label` | String |  | '{from}-{to} of {total}' | Rows range label next to the pager (if `paginated-rows` is enabled) |
| `paginated-rows` | Boolean |  | false | Show the rows page by page with a [pager](https://bcq-ui.brandcompete.com/ui/pager/) instead of virtual scrolling |
| `pager-props` | Object |  | {} | Props passed to the [pager](https://bcq-ui.brandcompete.com/ui/pager/), merged over `{ align: 'right', color, variant, size: items-font-size, visiblePages: 7, ellipsis: true }` |
| `reorderable-columns` | Boolean |  | false | Drag a column header sideways to move the column; a line shows where it will be dropped, and near the table's edges a wide table scrolls. A short press is still a click (sorting, if `sortable`), and the filters and resize handles don't start a drag. The order is in `v-model:column-order`; the visible columns menu (`toggle-columns`) follows it |
| `resizable-columns` | Boolean |  | false | Every column header gets a handle on its right edge: drag it to resize the column, or focus it and use the arrow keys (10px, 50px with Shift); double-clicking it restores the measured width. Content that doesn't fit is clipped. Per header, `resizable: false` leaves the column out. The widths are in `v-model:column-widths` |
| `resize-column-label` | String |  | 'Resize column {label}' | `aria-label` of the resize handles (if `resizable-columns` is enabled); `{label}` is replaced with the header's label |
| `row-height` | Number |  | undefined | Fixed row height in `px`. All rows share one height (cells don't wrap); by default it is measured from the header and a sample of rows |
| `searchable` | Boolean |  | false | Enable row search/filtering. Only the visible columns are searched, minus headers with `searchable: false` |
| `selectable-rows` | Boolean |  | false | Adds a [checkbox](https://bcq-ui.brandcompete.com/forms/checkbox/) column for selecting rows. The header checkbox (de)selects all rows matching the search and the column filters, on all pages |
| `select-all-label` | String |  | 'Select all rows' | `aria-label` of the header checkbox (if `selectable-rows` is enabled) |
| `select-row-label` | String |  | 'Select row {row}' | `aria-label` of the row checkboxes (if `selectable-rows` is enabled); `{row}` becomes the row's number |
| `searchable-icon` | String |  | 'filter' | Search/filter input icon (if `searchable` is enabled) |
| `searchable-label` | String |  | 'Filter Rows...' | Search/filter input label (if `searchable` is enabled) |
| `search-input-align` | String |  | 'left' | Search/filter input alignment (if `searchable` is enabled), one of `'left'` or `'right'` |
| `search-input-clearable` | Boolean |  | true | Clearable search/filter input (if `searchable` is enabled) |
| `search-input-grid-span` | Number |  | 4 | Search/filter input grid span if `searchable` is enabled (possible value: `1-12`) |
| `single-expand` | Boolean |  | false | Only one row is open at a time: opening a row closes the others |
| `sortable` | Boolean |  | false | Enable row sorting. Per header, `sortType` (`'auto'`, `'number'`, `'date'`, `'string'`) or a `sort` compare function can be set (check the code samples above). Empty values always sort last |
| `sticky-columns` | Number |  | 0 | How many leading columns stay visible while scrolling sideways; the expand and selection columns stick with them. The last sticky column casts a shadow once the rows are scrolled. Sticky columns can't be reordered, and other columns can't be dropped among them. Their background is `--data-table-sticky-background` (light) and `--data-table-sticky-background-dark` in `variables.css`, the card background by default: set it to the table's surroundings |
| `toggle-columns` | Boolean |  | false | Right-clicking the headers (or the context menu key) opens a [popover](https://bcq-ui.brandcompete.com/ui/popover/) with a checkbox per column, to show or hide columns. Used in conjunction with `v-model:visible-columns` |
| `visible-columns-context-menu-height` | String |  | '236px' | CSS `max-height` of the visible columns menu (if `toggle-columns` is enabled); longer lists scroll |
| `visible-columns-context-menu-width` | String |  | '300px' | CSS `width` of the visible columns menu (if `toggle-columns` is enabled) |
| `visible-columns-context-menu-z-index` | Number |  | 1100 | CSS `z-index` of the visible columns menu (if `toggle-columns` is enabled). The menu is teleported to `.bc-app`, so it must be above a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) (1000) holding the table |
| `visible-columns-label` | String |  | 'Visible columns' | `aria-label` of the visible columns menu (if `toggle-columns` is enabled) |
| `unselectable-rows` | Boolean |  | false | Apply the `select-none` [utility CSS class](https://bcq-ui.brandcompete.com/content/utility-css-classes/) to the rows |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, applied to the [pager](https://bcq-ui.brandcompete.com/ui/pager/) buttons (if `paginated-rows` is enabled) and the column filters' `boolean` buttons (if `filterable` is enabled) |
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
| `row-click` | Object | Emitted on row `click` |
| `row-dblclick` | Object | Emitted on row `dblclick` |

### Slots

| Slot | Description |
| --- | --- |
| `header` | Header slot |
| `footer` | Footer slot |
| `expanded` | The detail panel of an expanded row (if `expandable-rows` is enabled). Slot props: `{ item, index }`, `index` being the item's position in `items` |
| `custom slots` | Check demos and code samples for custom slots |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapseRows()` | - | Closes every detail panel and emits `update:expanded`. Call it through a template ref |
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
        { value: 'age', label: 'Age', filterType: 'number' },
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
        remote: index % 3 === 0,
        email: `${FIRST_NAMES[index % 10].toLowerCase()}.${LAST_NAMES[(index * 7) % 10].toLowerCase()}@example.com`,
        city: CITIES[index % 5]
      }))
    }
  }
}
</script>
```
