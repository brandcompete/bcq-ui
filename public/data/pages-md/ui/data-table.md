<code>bc-data-table</code> shows large datasets with sorting, search, column filters, row selection and expandable
details. Only the rows in view are rendered, so tens of thousands stay fast; <code>paginated-rows</code> shows them page
by page instead. In <strong>server-side mode</strong> (<code>load</code>) your API does the searching, filtering and sorting, and the table
requests only the rows it shows, with pagination or while scrolling. Columns can be resized, reordered, hidden and pinned,
and slots fill cells with your own content. Virtual scrolling needs <code>RecycleScroller</code> from
<code>vue-virtual-scroller</code>, which projects made with <a href="/getting-started/quick-start" v-link>create becquerel</a> already register.
