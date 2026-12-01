<template>
  <bc-container :inert="inert" :data-table="id" :class="[componentCssClasses]">
    <bc-grid v-if="$slots['header'] || searchable" :class="['mb-2']">
      <bc-grid-col :span="searchable ? 12 - searchInputGridSpan : 12" :class="['align-content-center', searchInputAlign === 'left' ? 'flex-order-1' : null]">
        <slot name="header" />
      </bc-grid-col>
      <bc-grid-col v-if="searchable" :span="searchInputGridSpan" :class="['align-content-center']">
        <bc-text-field block v-model:value="search" :clearable="searchInputClearable" :placeholder="searchableLabel" :icon-left="searchableIcon" :icon-provider="iconProvider" />
      </bc-grid-col>
    </bc-grid>
    <div :class="tableWrapperCssClasses">
      <div role="table" :aria-rowcount="rows.length + 1" :class="tableCssClasses" :style="tableStyle">
        <div ref="header" role="rowgroup" :class="theadCssClasses" @contextmenu.prevent="showVisibleColumnsContextMenu" @wheel.passive="onHeaderWheel">
          <div role="row" aria-rowindex="1" :class="theadTrCssClasses" :style="headerRowStyle">
            <div v-if="selectableRows" role="columnheader" :class="[thCssClasses, `${baseCss}-select-cell`]" @click.stop @dblclick.stop>
              <bc-checkbox :block="false" :checked="allRowsSelected" :indeterminate="someRowsSelected && !allRowsSelected" :icon-provider="iconProvider" :aria-label="selectAllLabel" @update:checked="setAllRowsSelected" />
            </div>
            <div role="columnheader" v-for="header in columns" :key="header.value" :aria-sort="ariaSort(header.value)" :class="[thCssClasses, sortable ? ['cursor-pointer', 'select-none'] : null, header.cssClasses || []]" :data-col="header.value" @click="sortable && toggleSort(header.value)">
              <span v-text="header.label" :class="['inline-block']" />
              <bc-icon v-if="sortable" size="1.25" :provider="iconProvider" :class="['align-middle', 'opacity-50', 'ml-1']" :name="sortingIcons(header.value)" />
            </div>
          </div>
        </div>
        <!-- pagination: only the current page's rows are rendered -->
        <div v-if="paginatedRows" ref="pagedBody" role="rowgroup" :class="tBodyCssClasses" @scroll.passive="syncHeaderScroll">
          <div role="row" v-for="(row, index) in pagedRows" :key="row.key" :aria-rowindex="pageOffset + index + 2" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null]" :style="pagedRowStyle" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
            <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`]" @click.stop @dblclick.stop>
              <bc-checkbox :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" @update:checked="setRowSelected(row.item, $event)" />
            </div>
            <div role="cell" v-for="header in columns" :key="header.value" :class="[tdCssClasses, header.cssClasses || [], row.item[header.value]?.cssClasses || []]" :data-col="header.value">
              <slot v-if="cellSlot(header, row.item)" :name="cellSlot(header, row.item)" :data="row.item[header.value]" />
              <template v-else>{{ row.item[header.value] }}</template>
            </div>
          </div>
          <bc-container v-if="!rows.length" v-text="noMatchingRecordsFoundLabel" :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']" />
        </div>
        <!-- virtual scrolling: RecycleScroller (vue-virtual-scroller) must be registered globally by the host app -->
        <recycle-scroller
          v-else
          ref="scroller"
          role="rowgroup"
          key-field="key"
          skip-hover
          :items="rows"
          :item-size="rowSize"
          :page-mode="!height"
          :style="height ? {height} : null"
          :class="tBodyCssClasses"
          @scroll.passive="syncHeaderScroll">
          <template v-slot="{item: row, index}">
            <div role="row" :aria-rowindex="index + 2" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null]" :style="bodyRowStyle" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
              <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`]" @click.stop @dblclick.stop>
                <bc-checkbox :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" @update:checked="setRowSelected(row.item, $event)" />
              </div>
              <div role="cell" v-for="header in columns" :key="header.value" :class="[tdCssClasses, header.cssClasses || [], row.item[header.value]?.cssClasses || []]" :data-col="header.value">
                <slot v-if="cellSlot(header, row.item)" :name="cellSlot(header, row.item)" :data="row.item[header.value]" />
                <template v-else>{{ row.item[header.value] }}</template>
              </div>
            </div>
          </template>
          <template v-if="!rows.length" v-slot:after>
            <bc-container v-text="noMatchingRecordsFoundLabel" :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']" />
          </template>
        </recycle-scroller>
      </div>
      <!-- hidden copy of the header and of a few sample rows, laid out with max-content columns: measures the column widths and the row height -->
      <div :class="`${baseCss}-measure`" aria-hidden="true" inert>
        <div ref="measure" :class="`${baseCss}-measure-grid`" :style="{gridTemplateColumns: `repeat(${columns.length + (selectableRows ? 1 : 0) || 1}, max-content)`}">
          <div :class="[`${baseCss}-measure-row`, makeFontSize(headersFontSize)]">
            <div v-if="selectableRows" data-measure-select :class="[thCssClasses, `${baseCss}-select-cell`]">
              <bc-checkbox :block="false" :icon-provider="iconProvider" />
            </div>
            <div v-for="header in columns" :key="header.value" data-measure-header :class="[thCssClasses, header.cssClasses || []]">
              <span v-text="header.label" :class="['inline-block']" />
              <bc-icon v-if="sortable" size="1.25" :provider="iconProvider" :class="['align-middle', 'opacity-50', 'ml-1']" :name="sortingIcons(header.value)" />
            </div>
          </div>
          <div v-for="(item, index) in measuredItems" :key="index" :class="[`${baseCss}-measure-row`, makeFontSize(itemsFontSize)]">
            <div v-if="selectableRows" data-measure-cell :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`]">
              <bc-checkbox :block="false" :icon-provider="iconProvider" />
            </div>
            <div v-for="header in columns" :key="header.value" data-measure-cell :class="[tdCssClasses, header.cssClasses || [], item[header.value]?.cssClasses || []]">
              <slot v-if="cellSlot(header, item)" :name="cellSlot(header, item)" :data="item[header.value]" />
              <template v-else>{{ item[header.value] }}</template>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="paginatedRows" :class="[`${baseCss}-pagination`, 'flex', 'flex-wrap', 'align-items-center', 'justify-content-between', 'gap-2', 'mt-2', makeFontSize(itemsFontSize)]">
      <div :class="['inline-flex', 'align-items-center', 'gap-2']">
        <template v-if="itemsPerPageOptions.length">
          <span v-text="itemsPerPageLabel" :class="['white-space-nowrap']" />
          <bc-dropdown :value="[currentItemsPerPage]" :items="itemsPerPageDropdownItems" :visible-items="itemsPerPageOptions.length" :icon-provider="iconProvider" width="90px" @update:value="setItemsPerPage($event[0])" />
        </template>
        <span v-text="pageInfo" :class="['white-space-nowrap', 'opacity-75']" />
      </div>
      <bc-pager v-bind="pagerBindings" :page="currentPage" :pages="pageCount" :icon-provider="iconProvider" @update:page="setPage" />
    </div>
    <bc-container v-if="$slots['footer']">
      <slot name="footer" />
    </bc-container>
    <template v-if="toggleColumns">
      <bc-card @click.prevent.stop :class="visibleColumnsContextMenuStyles" :style="visibleColumnsContextMenuCoords" elevation="2xl">
        <bc-card-text :padding="[]">
          <bc-list divider clickable hoverable :max-height="visibleColumnsContextMenuHeight" :style="{width: visibleColumnsContextMenuWidth}">
            <bc-list-item v-for="header in headers" @click="toggleColumn(header.value)" :class="[currentVisibleColumns.includes(header.value) ? 'opacity-100' : 'opacity-50']">
              <bc-list-item-icon>
                <bc-checkbox :class="['pointer-events-none']" :checked="currentVisibleColumns.includes(header.value)" />
              </bc-list-item-icon>
              <bc-list-item-content>
                <bc-list-item-content-sub-title :class="['text-sm']" v-text="header.label" />
              </bc-list-item-content>
            </bc-list-item>
          </bc-list>
        </bc-card-text>
      </bc-card>
    </template>
  </bc-container>
</template>
<script>
import {
  toRaw
} from 'vue'
import methods from '../../mixins/methods'

// @todo drag and drop to rearrange columns

/**
 * headers:
 * [{
 *  value: String,
 *  label: String,
 *  slot: String,
 *  cssClasses: String
 * }]
 *
 * items: [{
 *  headerValueKey1: { String, Number, Object, Array, Date },
 *  headerValueKey2: { String, Number, Object, Array, Date }
 * }]
 *
 * slots:
 * <template v-slot:header>header slot</template>
 * <template v-slot:footer>footer slot</template>
 *
 * Rows are virtualized with <recycle-scroller /> (vue-virtual-scroller), which the host app registers globally:
 * only the rows in (and near) the viewport are rendered. All rows share one height (row-height, or measured
 * from sample rows), cells don't wrap, and the column widths are measured from the header and sample rows
 * (the first rows plus, per column, the row with the longest value) in a hidden max-content grid.
 */

// how many leading rows are always part of the measuring sample
const MEASURED_LEADING_ROWS = 20
// row height used until the first measurement
const DEFAULT_ROW_HEIGHT = 32
// a single formatted number, optionally with a short prefix/suffix: $42, $1,605.03, -3.5, 12 %, 1,000 EUR
const NUMBER_PATTERN = /^[^\d\s-]{0,3}\s?-?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?\s?[^\d\s]{0,3}$/

export default {
  name: 'BcDataTable',
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-data-table-${this.uuid()}`,
      baseCss: this.componentBaseCss('data-table'),
      sortKey: null,
      sortDirection: 'ascending',
      search: '',
      visibleColumnsContextMenuCoords: null,
      // own copy of visible-columns: toggling works without v-model, and the parent's array is never mutated
      currentVisibleColumns: [...this.visibleColumns],
      columnWidths: {},
      measuredRowHeight: null,
      scrollbarWidth: 0,
      selectColumnWidth: 0,
      currentPage: this.page,
      currentItemsPerPage: this.itemsPerPage,
      // keys (itemKey values, or the item objects themselves) of the selected rows
      selectedKeys: new Set(this.selected.map(item => this.rowKey(item)))
    }
  },
  emits: [
    'update:visibleColumns',
    'update:page',
    'update:itemsPerPage',
    'update:selected',
    'row-click',
    'row-dblclick'
  ],
  props: {
    clickableRows: {
      type: Boolean
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    headers: {
      type: Array,
      default () {
        return []
      }
    },
    headersFontSize: {
      type: String,
      default: 'sm'
    },
    headersFontWeight: {
      type: String,
      default: 'semibold',
      validator: value => {
        return [
          'light',
          'normal',
          'medium',
          'semibold',
          'bold'
        ].includes(value)
      }
    },
    headersUppercase: {
      type: Boolean,
      default: true
    },
    height: {
      type: String
    },
    hoverable: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    itemKey: {
      type: String
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    itemsPerPage: {
      type: Number,
      default: 10,
      validator: value => value > 0
    },
    itemsPerPageLabel: {
      type: String,
      default: 'Rows per page'
    },
    itemsPerPageOptions: {
      type: Array,
      default () {
        return [10, 25, 50, 100]
      }
    },
    itemsFontSize: {
      type: String,
      default: 'sm'
    },
    noMatchingRecordsFoundLabel: {
      type: String,
      default: 'No matching records found...'
    },
    padding: {
      type: Array,
      default () {
        return [
          'p-1'
        ]
      }
    },
    page: {
      type: Number,
      default: 0
    },
    pageInfoLabel: {
      type: String,
      default: '{from}-{to} of {total}'
    },
    paginatedRows: {
      type: Boolean,
      default: false
    },
    pagerProps: {
      type: Object,
      default () {
        return {}
      }
    },
    rowHeight: {
      type: Number
    },
    searchable: {
      type: Boolean,
      default: false
    },
    selectableRows: {
      type: Boolean,
      default: false
    },
    selectAllLabel: {
      type: String,
      default: 'Select all rows'
    },
    selected: {
      type: Array,
      default () {
        return []
      }
    },
    searchableIcon: {
      type: String,
      default: 'filter'
    },
    searchableLabel: {
      type: String,
      default: 'Filter Rows...'
    },
    searchInputAlign: {
      type: String,
      default: 'left',
      validator (value) {
        return [
          'left',
          'right'
        ].includes(value)
      }
    },
    searchInputClearable: {
      type: Boolean,
      default: true
    },
    searchInputGridSpan: {
      type: Number,
      default: 4,
      validator (value) {
        return value > 0 && value <= 12
      }
    },
    sortable: {
      type: Boolean,
      default: false
    },
    toggleColumns: {
      type: Boolean,
      default: false
    },
    visibleColumns: {
      type: Array,
      default () {
        return []
      }
    },
    visibleColumnsContextMenuHeight: {
      type: String,
      default: '236px'
    },
    visibleColumnsContextMenuWidth: {
      type: String,
      default: '300px'
    },
    visibleColumnsContextMenuZIndex: {
      type: Number,
      default: 1000
    },
    unselectableRows: {
      type: Boolean
    },
    variant: {
      type: String,
      default: 'solid'
    },
    xAlign: {
      type: String,
      default: 'left',
      validator: value => {
        return [
          'left',
          'center',
          'right'
        ].includes(value)
      }
    },
    yAlign: {
      type: String,
      default: 'center',
      validator: value => {
        return [
          'start',
          'center',
          'end'
        ].includes(value)
      }
    },
    zebraRows: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    visibleColumnsContextMenuStyles () {
      return [
        this.visibleColumnsContextMenuCoords ? 'opacity-100' : ['opacity-0', 'pointer-events-none'],
        'fixed'
      ]
    },
    columns () {
      return this.toggleColumns ? this.headers.filter(header => this.currentVisibleColumns.includes(header.value)) : this.headers
    },
    // all items wrapped with a stable key (their index in items), as <recycle-scroller /> needs a key field
    keyedItems () {
      return this.items.map((item, index) => ({key: index, item}))
    },
    rows () {
      let rows = this.keyedItems
      // if searchable: matches the visible columns only (minus the ones with searchable: false)
      if (this.search?.trim()) {
        const search = this.search.trim().toLowerCase()
        const columns = this.columns.filter(header => header.searchable !== false)
        rows = rows.filter(row =>
          columns.some(header => this.cellText(row.item[header.value]).toLowerCase().includes(search))
        )
      }
      // if sortable
      const header = this.headers.find(header => header.value === this.sortKey)
      if (!this.sortable || !header || !rows.length) {
        return rows
      }
      const key = header.value
      const dir = this.sortDirection === 'ascending' ? 1 : -1
      // custom compare function
      if (typeof header.sort === 'function') {
        return [...rows].sort((a, b) => header.sort(a.item[key], b.item[key], a.item, b.item) * dir)
      }
      // sort values computed once per row; empty values always go last
      return rows
        .map(row => ({row, value: this.sortValue(row.item[key], header.sortType)}))
        .sort((a, b) => {
          if (a.value === null || b.value === null) {
            return (a.value === null) - (b.value === null)
          }
          if (typeof a.value === 'number' && typeof b.value === 'number') {
            return (a.value - b.value) * dir
          }
          return String(a.value).localeCompare(String(b.value), undefined, {sensitivity: 'base', numeric: true}) * dir
        })
        .map(entry => entry.row)
    },
    pageCount () {
      return Math.max(Math.ceil(this.rows.length / this.currentItemsPerPage), 1)
    },
    pageOffset () {
      return this.currentPage * this.currentItemsPerPage
    },
    pagedRows () {
      return this.rows.slice(this.pageOffset, this.pageOffset + this.currentItemsPerPage)
    },
    pageInfo () {
      const total = this.rows.length
      return this.pageInfoLabel
        .replace('{from}', total ? this.pageOffset + 1 : 0)
        .replace('{to}', this.pageOffset + this.pagedRows.length)
        .replace('{total}', total)
    },
    itemsPerPageDropdownItems () {
      return this.itemsPerPageOptions.map(value => ({value, label: String(value)}))
    },
    pagerBindings () {
      return {
        align: 'right',
        color: this.color,
        variant: this.variant,
        size: this.itemsFontSize,
        visiblePages: 7,
        ellipsis: true,
        ...this.pagerProps
      }
    },
    // the rows rendered in the hidden measuring grid: the leading rows, plus the row with the longest value of every column
    measuredItems () {
      const items = this.items
      const indexes = new Set()
      for (let i = 0; i < Math.min(MEASURED_LEADING_ROWS, items.length); i++) {
        indexes.add(i)
      }
      this.columns.forEach(header => {
        let longest = -1
        let longestIndex = -1
        items.forEach((item, index) => {
          const length = this.cellText(item[header.value]).length
          if (length > longest) {
            longest = length
            longestIndex = index
          }
        })
        if (longestIndex > -1) {
          indexes.add(longestIndex)
        }
      })
      return [...indexes].map(index => items[index])
    },
    rowSize () {
      return this.rowHeight || this.measuredRowHeight || DEFAULT_ROW_HEIGHT
    },
    // fixed minimum (measured) width for every column, extra space is shared proportionally
    gridTemplateColumns () {
      const columns = this.columns.map(header => {
        const width = this.columnWidths[header.value]
        return width ? `minmax(${width}px, ${width}fr)` : 'minmax(0, 1fr)'
      })
      // the selection column keeps its measured width
      if (this.selectableRows) {
        columns.unshift(this.selectColumnWidth ? `${this.selectColumnWidth}px` : 'max-content')
      }
      return columns.join(' ') || 'auto'
    },
    columnsMinWidth () {
      return this.columns.reduce((sum, header) => sum + (this.columnWidths[header.value] || 0), this.selectableRows ? this.selectColumnWidth : 0)
    },
    // selection state of the rows matching the search (all pages)
    allRowsSelected () {
      return this.rows.length > 0 && this.rows.every(row => this.isRowSelected(row.item))
    },
    someRowsSelected () {
      return this.rows.some(row => this.isRowSelected(row.item))
    },
    // the rows area scrolls horizontally (so its scrollbars stay in view), the header follows it
    tableStyle () {
      return {
        '--bc-data-table-columns-min-width': `${this.columnsMinWidth}px`
      }
    },
    headerRowStyle () {
      return {
        gridTemplateColumns: this.gridTemplateColumns,
        alignItems: this.yAlign,
        // the body's vertical scrollbar takes this space next to the rows
        paddingRight: `${this.scrollbarWidth}px`,
        minWidth: `${this.columnsMinWidth + this.scrollbarWidth}px`
      }
    },
    // paginated rows aren't recycled, so they may grow taller than the measured height
    pagedRowStyle () {
      return {
        gridTemplateColumns: this.gridTemplateColumns,
        alignItems: this.yAlign,
        minHeight: `${this.rowSize}px`
      }
    },
    bodyRowStyle () {
      return {
        gridTemplateColumns: this.gridTemplateColumns,
        alignItems: this.yAlign,
        height: `${this.rowSize}px`
      }
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.zebraRows ? `${baseCss}-zebra-rows` : null,
        this.hoverable ? `${baseCss}-hoverable` : null,
        // paginated: the rows-per-page dropdown opens below the table and must not be clipped
        this.paginatedRows ? null : 'overflow-hidden',
        'w-full'
      ]
    },
    tableWrapperCssClasses () {
      return [
        `${this.baseCss}-table-container`,
        'overflow-hidden'
      ]
    },
    theadCssClasses () {
      return [
        `${this.baseCss}-table-header`,
        'table-layout-thead',
        'select-none',
        this.makeFontSize(this.headersFontSize)
      ]
    },
    theadTrCssClasses () {
      return [
        `${this.baseCss}-table-header-row`
      ]
    },
    tableCssClasses () {
      return [
        `${this.baseCss}-table`
      ]
    },
    thCssClasses () {
      return [
        this.padding,
        this.headersUppercase ? 'uppercase' : null,
        this.makeFontWeight(this.headersFontWeight),
        `text-${this.xAlign}`,
        'white-space-nowrap'
      ]
    },
    tBodyCssClasses () {
      return [
        `${this.baseCss}-table-body`,
        this.makeFontSize(this.itemsFontSize),
        `text-${this.xAlign}`
      ]
    },
    tdCssClasses () {
      return [
        `${this.baseCss}-table-cell`,
        'p-1'
      ]
    },
    tBodyTrCssClasses () {
      return [
        `${this.baseCss}-table-body-row`,
        this.clickableRows ? 'cursor-pointer' : null,
        this.unselectableRows ? 'select-none' : null,
        'table-layout-tr'
      ]
    }
  },
  watch: {
    // re-measure when the measured content changes (the ResizeObserver misses changes that keep the grid's size)
    columns () {
      this.$nextTick(this.measure)
    },
    measuredItems () {
      this.$nextTick(this.measure)
    },
    // switching modes replaces the rows container
    paginatedRows () {
      this.$nextTick(this.observeBody)
    },
    page (value) {
      this.setPage(value)
    },
    itemsPerPage (value) {
      this.setItemsPerPage(value)
    },
    // back to the first page when the filter or the sorting changes
    search () {
      this.setPage(0)
    },
    sortKey () {
      this.setPage(0)
    },
    sortDirection () {
      this.setPage(0)
    },
    // v-model:visible-columns changed by the parent
    visibleColumns (value) {
      this.currentVisibleColumns = [...value]
    },
    // v-model:selected changed by the parent
    selected (value) {
      const keys = value.map(item => this.rowKey(item))
      if (keys.length !== this.selectedKeys.size || keys.some(key => !this.selectedKeys.has(key))) {
        this.selectedKeys = new Set(keys)
      }
    },
    // drop the selected keys whose rows are gone (e.g. items reloaded without an item-key)
    items () {
      const keys = new Set(this.items.map(item => this.rowKey(item)))
      const kept = [...this.selectedKeys].filter(key => keys.has(key))
      if (kept.length !== this.selectedKeys.size) {
        this.selectedKeys = new Set(kept)
        this.emitSelected()
      }
    },
    // stay on an existing page when the rows shrink
    pageCount (value) {
      if (this.currentPage > value - 1) {
        this.setPage(value - 1)
      }
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    document.removeEventListener('click', this.documentClick)
    this.resizeObserver?.disconnect()
  },
  methods: {
    cellSlot (header, item) {
      return header.slot || item[header.value]?.slot
    },
    // a comparable value for sorting: a number, a string, or null (empty); sortType is one of auto (default), number, date or string
    sortValue (value, sortType = 'auto') {
      if (value === null || value === undefined || value === '') {
        return null
      }
      if (sortType === 'string') {
        return this.cellText(value)
      }
      if (sortType === 'date') {
        // tolerates a space before the UTC offset: 2015-08-03T11:36:29 -03:00
        const time = value instanceof Date ? value.getTime() : Date.parse(String(value).trim().replace(/\s+([+-]\d{2}:?\d{2})$/, '$1'))
        return isNaN(time) ? null : time
      }
      if (typeof value === 'number' || typeof value === 'boolean') {
        return Number(value)
      }
      if (value instanceof Date) {
        return value.getTime()
      }
      const text = this.cellText(value).trim()
      if (sortType === 'number' || NUMBER_PATTERN.test(text)) {
        const number = parseFloat(text.replace(/[^0-9.\-]/g, ''))
        return isNaN(number) ? (sortType === 'number' ? null : text) : number
      }
      return text
    },
    cellText (cell) {
      return Array.isArray(cell) ? cell.join(' ') : String(cell ?? '')
    },
    init () {
      const $el = this.$el
      const parentStyle = getComputedStyle(this.$parent.$el)
      const parentWidth = parseInt(parentStyle.width, 10)
      const parentPaddingLeft = parseInt(parentStyle.paddingLeft, 10) || 0
      const parentPaddingRight = parseInt(parentStyle.paddingRight, 10) || 0
      document.addEventListener('click', this.documentClick)
      $el.style.maxWidth = `${parentWidth - parentPaddingRight - parentPaddingLeft}px`
      $el.classList.remove('hidden')
      // the measuring grid changes size when its content (fonts, slots, data) does; the scroller when its scrollbar appears
      this.resizeObserver = new ResizeObserver(() => this.measure())
      this.resizeObserver.observe(this.$refs.measure)
      this.observeBody()
    },
    // the header can't be scrolled by the user (overflow: hidden), it mirrors the rows' horizontal scroll
    syncHeaderScroll ($event) {
      if (this.$refs.header) {
        this.$refs.header.scrollLeft = $event.target.scrollLeft
      }
    },
    // horizontal wheel/trackpad scrolling over the header scrolls the rows
    onHeaderWheel ($event) {
      const body = this.bodyEl()
      if (body && $event.deltaX) {
        body.scrollLeft += $event.deltaX
      }
    },
    // the rows container: the virtual scroller or the paginated rows
    bodyEl () {
      return this.paginatedRows ? this.$refs.pagedBody : this.$refs.scroller?.$el
    },
    observeBody () {
      if (this.observedBody) {
        this.resizeObserver.unobserve(this.observedBody)
      }
      this.observedBody = this.bodyEl()
      if (this.observedBody) {
        this.resizeObserver.observe(this.observedBody)
      }
      this.measure()
    },
    // the selection identity of an item: its item-key value, or the item itself
    rowKey (item) {
      return this.itemKey ? item?.[this.itemKey] : toRaw(item)
    },
    isRowSelected (item) {
      return this.selectedKeys.has(this.rowKey(item))
    },
    setRowSelected (item, selected) {
      const key = this.rowKey(item)
      if (selected) {
        this.selectedKeys.add(key)
      } else {
        this.selectedKeys.delete(key)
      }
      this.emitSelected()
    },
    // (de)selects every row matching the search, on all pages
    setAllRowsSelected (selected) {
      this.rows.forEach(row => {
        const key = this.rowKey(row.item)
        if (selected) {
          this.selectedKeys.add(key)
        } else {
          this.selectedKeys.delete(key)
        }
      })
      this.emitSelected()
    },
    // public: a new plain array of the selected items (the original objects, not reactive proxies), in the order of items; call it through a template ref
    getSelectedRows () {
      return toRaw(this.items).filter(item => this.isRowSelected(item))
    },
    emitSelected () {
      this.$emit('update:selected', this.getSelectedRows())
    },
    setPage (page) {
      const value = Math.min(Math.max(page, 0), this.pageCount - 1)
      if (value !== this.currentPage) {
        this.currentPage = value
        this.$emit('update:page', value)
      }
    },
    setItemsPerPage (itemsPerPage) {
      if (itemsPerPage > 0 && itemsPerPage !== this.currentItemsPerPage) {
        // keep the first row of the current page visible
        const firstRow = this.pageOffset
        this.currentItemsPerPage = itemsPerPage
        this.$emit('update:itemsPerPage', itemsPerPage)
        this.setPage(Math.floor(firstRow / itemsPerPage))
      }
    },
    measure () {
      const grid = this.$refs.measure
      if (!grid) {
        return
      }
      // header cells come first, in column order; grid items stretch, so every cell is as wide/high as its track
      const headerCells = grid.querySelectorAll('[data-measure-header]')
      const widths = {}
      this.columns.forEach((header, index) => {
        if (headerCells[index]) {
          widths[header.value] = Math.ceil(headerCells[index].getBoundingClientRect().width)
        }
      })
      const selectCell = grid.querySelector('[data-measure-select]')
      this.selectColumnWidth = selectCell ? Math.ceil(selectCell.getBoundingClientRect().width) : 0
      // only assign on change, a new object would re-render every row
      if (JSON.stringify(widths) !== JSON.stringify(this.columnWidths)) {
        this.columnWidths = widths
      }
      let height = 0
      grid.querySelectorAll('[data-measure-cell]').forEach(cell => {
        height = Math.max(height, cell.getBoundingClientRect().height)
      })
      // + the rows' bottom border (rows are border-box)
      const row = this.bodyEl()?.querySelector(`.${this.baseCss}-table-body-row`)
      const border = row ? parseFloat(getComputedStyle(row).borderBottomWidth) || 0 : 1
      this.measuredRowHeight = height ? Math.ceil(height + border) : null
      const body = this.bodyEl()
      this.scrollbarWidth = body && this.height && !this.paginatedRows ? body.offsetWidth - body.clientWidth : 0
    },
    sortingIcons (key) {
      return this.sortKey === key ? (this.sortDirection === 'ascending' ? 'chevron-up' : 'chevron-down') : 'unfold-more-horizontal'
    },
    ariaSort (key) {
      return this.sortable && this.sortKey === key ? this.sortDirection : null
    },
    documentClick (e) {
      this.hideVisibleColumnsContextMenu()
    },
    showVisibleColumnsContextMenu ($event) {
      const margin = 8
      if (!this.toggleColumns) {
        return
      }
      this.visibleColumnsContextMenuCoords = {
        left: `${Math.min(Math.max($event.clientX, margin), window.innerWidth - parseInt(this.visibleColumnsContextMenuWidth, 10) - margin)}px`,
        top: `${Math.min(Math.max($event.clientY, margin), window.innerHeight -  parseInt(this.visibleColumnsContextMenuHeight, 10) - margin)}px`,
        zIndex: this.visibleColumnsContextMenuZIndex
      }
    },
    hideVisibleColumnsContextMenu () {
      this.visibleColumnsContextMenuCoords = null
    },
    toggleSort (key) {
      if (this.sortKey === key) {
        this.sortDirection = this.sortDirection === 'ascending' ? 'descending' : 'ascending'
      } else {
        this.sortKey = key
        this.sortDirection = 'ascending'
      }
    },
    onDblClick (item) {
      this.$emit('row-dblclick', item)
    },
    onRowClick (item) {
      this.$emit('row-click', item)
    },
    toggleColumn (column) {
      const visible = this.currentVisibleColumns.includes(column)
      // a new array, in the order of the headers
      const columns = this.headers.map(header => header.value).filter(value => value === column ? !visible : this.currentVisibleColumns.includes(value))
      this.currentVisibleColumns = columns
      this.$emit('update:visibleColumns', columns)
    }
  }
}
</script>
<style>
.bc-data-table .bc-data-table-table-header-row,
.bc-data-table .bc-data-table-table-body-row
{
  display: grid;
  box-sizing: border-box;
}

.bc-data-table .bc-data-table-table-header
{
  min-height: 34px;
  overflow: hidden;
}

/* the rows area is the horizontal scroll container, so its scrollbars stay inside the visible area */
.bc-data-table .bc-data-table-table-body
{
  overflow-x: auto;
}

.bc-data-table .bc-data-table-table-body-row,
.bc-data-table .bc-data-table-table-body .vue-recycle-scroller__item-wrapper
{
  min-width: var(--bc-data-table-columns-min-width);
}

/* cells never wrap: every row has the same height */
.bc-data-table .bc-data-table-table-cell
{
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.bc-data-table.bc-data-table-hoverable .bc-data-table-table-body-row:hover
{
  background: var(--data-table-row-\:hover);
}

.bc-data-table.bc-data-table-zebra-rows .bc-data-table-table-body-row-even
{
  background: var(--data-table-zebra-rows-even);
}

/* after zebra-rows and hover, with the same specificity */
.bc-data-table .bc-data-table-table-body-row.bc-data-table-table-body-row-selected
{
  background: var(--data-table-row-selected);
}

.bc-data-table .bc-data-table-select-cell
{
  display: flex;
  align-items: center;
  justify-content: center;
}

/* the hidden measuring grid: laid out, but takes no space and is never seen */
.bc-data-table .bc-data-table-measure
{
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
}

.bc-data-table .bc-data-table-measure-grid
{
  display: grid;
  width: max-content;
  align-items: start;
}

.bc-data-table .bc-data-table-measure-row
{
  display: contents;
}

.bc-data-table .bc-data-table-measure-grid .bc-data-table-table-cell
{
  overflow: visible;
}
</style>
