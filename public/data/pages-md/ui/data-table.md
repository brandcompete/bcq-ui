Becquerel's <code>bc-data-table</code> is a flexible component for displaying large datasets in a responsive
grid/table layout. It includes built-in sorting, per-column filters and global search, pagination, 
and column visibility controls, making it easy to explore and manage complex data. 
It also supports custom column templates for rendering formatted values, badges, 
icons, actions, or fully custom Vue content, while remaining performant and easy to 
integrate into data-driven applications.

Rows are virtualized with <code>vue-virtual-scroller</code>: only the rows in (and near) the viewport are rendered,
so tables with tens of thousands of rows stay fast. Column widths and the row height are measured from the
header and a sample of rows, so every row has the same height and cells don't wrap. Like <code>bc-dropdown</code>,
it requires <code>RecycleScroller</code> to be registered globally (see the installation code sample).

Set <code>paginated-rows</code> to show the rows page by page instead, with a <code>bc-pager</code>, a rows per page dropdown
and the current rows range below the table (<code>v-model:page</code>, <code>v-model:items-per-page</code>).

Set <code>selectable-rows</code> to add a checkbox column: <code>v-model:selected</code> holds the selected items (the items themselves
are never modified), and the header checkbox selects or deselects every row matching the search, on all pages. Set
<code>item-key</code> to an identifying property (e.g. <code>'id'</code>) to keep the selection when <code>items</code> is reloaded.

Set <code>resizable-columns</code> to resize the columns by dragging the right edge of their headers (or with the arrow keys on a
focused edge; a double click restores the measured width). <code>v-model:column-widths</code> holds the widths, so they can be saved
and passed back in. Set <code>reorderable-columns</code> to move columns by dragging their headers sideways; the order is in
<code>v-model:column-order</code>.

Set <code>sticky-columns</code> to keep the first columns in view while scrolling sideways (the selection column sticks with
them), and <code>expandable-rows</code> to open a detail panel under a row with the <code>expanded</code> slot
(<code>v-model:expanded</code>), with pagination as well as with virtual scrolling.
