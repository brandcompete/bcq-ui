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
            <div v-if="expandableRows" role="columnheader" :class="[thCssClasses, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0)" @click.stop @dblclick.stop><span :class="['sr-only']">{{ expandRowLabel }}</span></div>
            <div v-if="selectableRows" role="columnheader" :class="[thCssClasses, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack)" @click.stop @dblclick.stop>
              <bc-checkbox :block="false" :checked="allRowsSelected" :indeterminate="someRowsSelected && !allRowsSelected" :icon-provider="iconProvider" :aria-label="selectAllLabel" @update:checked="setAllRowsSelected" />
            </div>
            <div role="columnheader" v-for="(header, index) in columns" :key="header.value" :aria-sort="ariaSort(header.value)" :class="[thCssClasses, sortable ? ['cursor-pointer', 'select-none'] : null, isColumnResizable(header) ? `${baseCss}-resizable-cell` : null, reorderableColumns ? `${baseCss}-reorderable-cell` : null, reorderColumn === header.value ? `${baseCss}-reorder-source` : null, stickyCellCssClasses(leadingTracks + index), header.cssClasses || []]" :style="stickyCellStyle(leadingTracks + index)" :data-col="header.value" @pointerdown="startReorder(header, $event)" @click="onHeaderClick(header)">
              <span v-text="header.label" :class="['inline-block']" />
              <span v-if="sortable" :class="[`${baseCss}-sort-icons`, 'inline-flex', 'flex-column', 'align-middle', 'ml-1']" aria-hidden="true">
                <bc-icon name="chevron-up" size="1.5" :provider="iconProvider" :class="sortIconCssClasses(header.value, 'ascending')" />
                <bc-icon name="chevron-down" size="1.5" :provider="iconProvider" :class="sortIconCssClasses(header.value, 'descending')" />
              </span>
              <!-- column filter: under the label and the sort icon; its clicks don't sort and its right clicks don't open the columns menu -->
              <div v-if="isColumnFilterable(header)" :id="`${id}-filter-${index}`" :class="filterCssClasses(header)" @click.stop @dblclick.stop @contextmenu.stop>
                <div v-if="columnFilterType(header) === 'number'" :class="['flex', 'gap-1']">
                  <bc-text-field block type="number" :size="headersFontSize" :value="filterBound(header.value, 'min')" :placeholder="currentFilterLabels.min" :icon-provider="iconProvider" :class="['flex-1', 'min-w-0']" @update:value="setFilterBound(header.value, 'min', $event)" />
                  <bc-text-field block type="number" :size="headersFontSize" :value="filterBound(header.value, 'max')" :placeholder="currentFilterLabels.max" :icon-provider="iconProvider" :class="['flex-1', 'min-w-0']" @update:value="setFilterBound(header.value, 'max', $event)" />
                </div>
                <template v-else-if="columnFilterType(header) === 'select'">
                  <!-- a read-only field opening a list of the column's values (teleported: the header clips its content) -->
                  <bc-text-field block clearable :size="headersFontSize" :value="selectFilterText(header.value)" :placeholder="currentFilterLabels.all" :icon-right="filterSelectIcon" :icon-provider="iconProvider" @update:value="!$event && setFilter(header.value, [])" @pointerdown="onSelectFilterPointerDown(header.value, $event)" @keydown="onSelectFilterKeyDown(header.value, $event)" />
                  <bc-popover ref="filterPopovers" trigger="manual" placement="bottom-start" match-anchor-width max-height="260px" :visible="openFilter === header.value" :anchor="`#${id}-filter-${index} .bc-text-field-wrapper`" :class="['p-2']" @update:visible="setFilterOpen(header.value, $event)">
                    <bc-container :data-filter-options="header.value" :class="['flex', 'flex-column', 'gap-1', makeFontSize(itemsFontSize)]">
                      <bc-checkbox v-for="option in filterOptions(header)" :key="option" :label="option" :checked="isFilterOptionChecked(header.value, option)" :icon-provider="iconProvider" @update:checked="setFilterOption(header.value, option, $event)" />
                      <bc-container v-if="!filterOptions(header).length" :class="['p-1', 'opacity-50']">{{ noMatchingRecordsFoundLabel }}</bc-container>
                    </bc-container>
                  </bc-popover>
                </template>
                <bc-date-picker v-else-if="columnFilterType(header) === 'date'" block clearable range :size="headersFontSize" :color="color" :value="currentFilters[header.value] || []" :placeholder="currentFilterLabels.date" :icon-provider="iconProvider" v-bind="filterDatePickerProps" @update:value="setFilter(header.value, $event)" />
                <bc-btn-group v-else-if="columnFilterType(header) === 'boolean'" block exclusive :aria-label="header.label" :size="headersFontSize" :color="color" :variant="variant" :buttons="booleanFilterButtons" :selection="[booleanFilterSelection(header.value)]" :icon-provider="iconProvider" @update:selection="setBooleanFilter(header.value, $event[0])" />
                <bc-text-field v-else block clearable :size="headersFontSize" :value="currentFilters[header.value] || ''" :placeholder="currentFilterLabels.text" :icon-provider="iconProvider" @update:value="setFilter(header.value, $event)" />
              </div>
              <!-- column resizing: drag the right edge, arrow keys when focused, double click for the measured width again -->
              <span v-if="isColumnResizable(header)" role="separator" aria-orientation="vertical" tabindex="0" :aria-label="resizeColumnLabel.replace('{label}', header.label)" :aria-valuenow="currentColumnWidths[header.value] || measuredColumnWidths[header.value]" :aria-valuemin="minColumnWidth" :class="[`${baseCss}-resize-handle`, resizingColumn === header.value ? `${baseCss}-resize-handle-active` : null]" @pointerdown="startResize(header, $event)" @click.stop @dblclick.stop="resetColumnWidth(header.value)" @keydown="onResizeKeyDown(header, $event)" />
            </div>
            <!-- column reordering: where the dragged column would be dropped -->
            <span v-if="reorderColumn && dropIndicatorLeft !== null" :class="`${baseCss}-drop-indicator`" :style="{left: `${dropIndicatorLeft}px`}" aria-hidden="true" />
          </div>
        </div>
        <!-- pagination: only the current page's rows are rendered -->
        <div v-if="paginatedRows" ref="pagedBody" role="rowgroup" :class="tBodyCssClasses" @scroll.passive="syncHeaderScroll">
          <div role="row" v-for="(row, index) in pagedRows" :key="row.key" :aria-rowindex="pageOffset + index + 2" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null, isRowExpanded(row.item) ? `${baseCss}-table-body-row-expanded` : null]" :style="pagedRowStyle" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
            <div v-if="expandableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0)" @click.stop @dblclick.stop>
              <button type="button" :aria-expanded="isRowExpanded(row.item) ? 'true' : 'false'" :aria-controls="isRowExpanded(row.item) ? expandedPanelId(row.key) : null" :aria-label="expandRowLabel" :class="[`${baseCss}-expand-button`, isRowExpanded(row.item) ? `${baseCss}-expand-button-open` : null]" @click="toggleRowExpanded(row.item)">
                <bc-icon :name="expandIcon" :provider="iconProvider" />
              </button>
            </div>
            <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack)" @click.stop @dblclick.stop>
              <bc-checkbox :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" :aria-label="rowSelectLabel(pageOffset + index + 1)" @update:checked="setRowSelected(row.item, $event)" />
            </div>
            <div role="cell" v-for="(header, columnIndex) in columns" :key="header.value" :class="[tdCssClasses, stickyCellCssClasses(leadingTracks + columnIndex), header.cssClasses || [], row.item[header.value]?.cssClasses || []]" :style="stickyCellStyle(leadingTracks + columnIndex)" :data-col="header.value">
              <slot v-if="cellSlot(header, row.item)" :name="cellSlot(header, row.item)" :data="row.item[header.value]" />
              <span v-else :class="`${baseCss}-cell-text`">{{ row.item[header.value] }}</span>
            </div>
            <!-- row expansion: the detail panel spans every column, under the cells -->
            <div v-if="expandableRows && isRowExpanded(row.item)" :ref="el => observeExpandedPanel(el, row.key)" :id="expandedPanelId(row.key)" role="cell" :aria-colspan="columns.length + leadingTracks" :class="[`${baseCss}-expanded-panel`]" @click.stop @dblclick.stop>
              <slot name="expanded" :item="row.item" :index="row.key" />
            </div>
          </div>
          <bc-container v-if="!rows.length" :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']">{{ noMatchingRecordsFoundLabel }}</bc-container>
        </div>
        <!-- virtual scrolling: RecycleScroller (vue-virtual-scroller) must be registered globally by the host app -->
        <recycle-scroller
          v-else
          ref="scroller"
          role="rowgroup"
          key-field="key"
          skip-hover
          size-field="size"
          :items="scrollerRows"
          :item-size="expandableRows ? null : rowSize"
          :page-mode="!height"
          :style="height ? {height} : null"
          :class="tBodyCssClasses"
          @scroll.passive="syncHeaderScroll">
          <template v-slot="{item: row, index}">
            <div role="row" :aria-rowindex="index + 2" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null, isRowExpanded(row.item) ? `${baseCss}-table-body-row-expanded` : null]" :style="virtualRowStyle(row)" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
              <div v-if="expandableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0)" @click.stop @dblclick.stop>
                <button type="button" :aria-expanded="isRowExpanded(row.item) ? 'true' : 'false'" :aria-controls="isRowExpanded(row.item) ? expandedPanelId(row.key) : null" :aria-label="expandRowLabel" :class="[`${baseCss}-expand-button`, isRowExpanded(row.item) ? `${baseCss}-expand-button-open` : null]" @click="toggleRowExpanded(row.item)">
                  <bc-icon :name="expandIcon" :provider="iconProvider" />
                </button>
              </div>
              <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack)" @click.stop @dblclick.stop>
                <bc-checkbox :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" :aria-label="rowSelectLabel(index + 1)" @update:checked="setRowSelected(row.item, $event)" />
              </div>
              <div role="cell" v-for="(header, columnIndex) in columns" :key="header.value" :class="[tdCssClasses, stickyCellCssClasses(leadingTracks + columnIndex), header.cssClasses || [], row.item[header.value]?.cssClasses || []]" :style="stickyCellStyle(leadingTracks + columnIndex)" :data-col="header.value">
                <slot v-if="cellSlot(header, row.item)" :name="cellSlot(header, row.item)" :data="row.item[header.value]" />
                <span v-else :class="`${baseCss}-cell-text`">{{ row.item[header.value] }}</span>
              </div>
              <!-- row expansion: the detail panel spans every column, under the cells -->
              <div v-if="expandableRows && isRowExpanded(row.item)" :ref="el => observeExpandedPanel(el, row.key)" :id="expandedPanelId(row.key)" role="cell" :aria-colspan="columns.length + leadingTracks" :class="[`${baseCss}-expanded-panel`]" @click.stop @dblclick.stop>
                <slot name="expanded" :item="row.item" :index="row.key" />
              </div>
            </div>
          </template>
          <template v-if="!rows.length" v-slot:after>
            <bc-container :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']">{{ noMatchingRecordsFoundLabel }}</bc-container>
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
            <div v-for="header in columns" :key="header.value" data-measure-header :class="[thCssClasses, header.cssClasses || [], isColumnFilterable(header) ? `${baseCss}-measure-filter-${columnFilterType(header)}` : null]">
              <span v-text="header.label" :class="['inline-block']" />
              <span v-if="sortable" :class="[`${baseCss}-sort-icons`, 'inline-flex', 'flex-column', 'align-middle', 'ml-1']" aria-hidden="true">
                <bc-icon name="chevron-up" size="1.5" :provider="iconProvider" :class="sortIconCssClasses(header.value, 'ascending')" />
                <bc-icon name="chevron-down" size="1.5" :provider="iconProvider" :class="sortIconCssClasses(header.value, 'descending')" />
              </span>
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
    <!-- column reordering: the dragged column's label follows the pointer -->
    <div v-if="reorderColumn" :class="[`${baseCss}-drag-ghost`, thCssClasses, makeFontSize(headersFontSize)]" :style="{left: `${reorderPoint.x}px`, top: `${reorderPoint.y}px`}" aria-hidden="true" v-text="reorderLabel" />
    <!-- the visible columns menu: a popover anchored to an invisible point where the header was right-clicked -->
    <template v-if="toggleColumns">
      <span :id="`${id}-columns-menu-anchor`" :class="`${baseCss}-columns-menu-anchor`" :style="columnsMenuAnchorStyle" aria-hidden="true" />
      <bc-popover
        trigger="manual"
        placement="bottom-start"
        :offset="2"
        :visible="columnsMenuVisible"
        :anchor="`#${id}-columns-menu-anchor`"
        :width="visibleColumnsContextMenuWidth"
        :max-height="visibleColumnsContextMenuHeight"
        :z-index="visibleColumnsContextMenuZIndex"
        :aria-label="visibleColumnsLabel"
        @update:visible="columnsMenuVisible = $event">
        <bc-list divider hoverable>
          <bc-list-item v-for="header in orderedHeaders" :key="header.value" :class="[currentVisibleColumns.includes(header.value) ? 'opacity-100' : 'opacity-50']">
            <bc-list-item-content :class="['px-2', 'py-1']">
              <bc-checkbox block :label="header.label" :checked="currentVisibleColumns.includes(header.value)" :icon-provider="iconProvider" :class="['text-sm']" @update:checked="toggleColumn(header.value)" />
            </bc-list-item-content>
          </bc-list-item>
        </bc-list>
      </bc-popover>
    </template>
  </bc-container>
</template>
<script>
import {
  toRaw
} from 'vue'
import methods from '../../mixins/methods'
import { ISO_DATE, toIso } from '../calendar/dates.js'
import BcBtnGroup from '../btn-group/btn-group.vue'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcContainer from '../container/container.vue'
import BcDatePicker from '../date-picker/date-picker.vue'
import BcDropdown from '../dropdown/dropdown.vue'
import BcGrid from '../grid/grid.vue'
import BcGridCol from '../grid-col/grid-col.vue'
import BcIcon from '../icon/icon.vue'
import BcList from '../list/list.vue'
import BcListItem from '../list-item/list-item.vue'
import BcListItemContent from '../list-item-content/list-item-content.vue'
import BcPager from '../pager/pager.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'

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
// pointer movement (px) that turns a press on a header into a column drag; less is a click (sorting)
const REORDER_THRESHOLD = 5
// distance (px) from the table's left/right edge at which a column drag scrolls the table, and the fastest step per frame
const REORDER_SCROLL_EDGE = 40
const REORDER_SCROLL_STEP = 16
// row height used until the first measurement
const DEFAULT_ROW_HEIGHT = 32
// row expansion: the width (px) of the expand column, and the height assumed for a detail panel until it is measured
const EXPAND_COLUMN_WIDTH = 40
const DEFAULT_EXPANDED_HEIGHT = 120
// the column filters' texts, merged with the filter-labels prop
const DEFAULT_FILTER_LABELS = {
  text: 'Filter...',
  min: 'Min',
  max: 'Max',
  all: 'All',
  selected: '{count} selected',
  date: 'Date range',
  any: 'Any',
  yes: 'Yes',
  no: 'No'
}
const FILTER_TYPES = [
  'text',
  'number',
  'select',
  'date',
  'boolean'
]
// cell texts a boolean filter reads as true or false (lowercase, trimmed); anything else matches neither
const TRUE_TEXTS = ['true', 'yes', '1', 'on']
const FALSE_TEXTS = ['false', 'no', '0', 'off']
// a copy of a filters object with its values (arrays, {min, max}) copied too: the prop and the emitted objects are never shared
const copyFilters = filters => {
  const copy = {}
  Object.keys(filters || {}).forEach(key => {
    const value = filters[key]
    copy[key] = Array.isArray(value) ? [...value] : (value && typeof value === 'object' ? {...value} : value)
  })
  return copy
}
// a single formatted number, optionally with a short prefix/suffix: $42, $1,605.03, -3.5, 12 %, 1,000 EUR
const NUMBER_PATTERN = /^[^\d\s-]{0,3}\s?-?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?\s?[^\d\s]{0,3}$/

export default {
  name: 'BcDataTable',
  components: {
    BcBtnGroup,
    BcCheckbox,
    BcContainer,
    BcDatePicker,
    BcDropdown,
    BcGrid,
    BcGridCol,
    BcIcon,
    BcList,
    BcListItem,
    BcListItemContent,
    BcPager,
    BcPopover,
    BcTextField
  },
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
      // the visible columns menu: open state and the viewport point it opens at
      columnsMenuVisible: false,
      columnsMenuPoint: {x: 0, y: 0},
      // own copy of visible-columns: toggling works without v-model, and the parent's array is never mutated
      currentVisibleColumns: [...this.visibleColumns],
      // widths measured in the hidden grid, and the manual ones (v-model:column-widths), keyed by header value
      measuredColumnWidths: {},
      currentColumnWidths: {...this.columnWidths},
      // the header value of the column being resized by dragging
      resizingColumn: null,
      // own copy of v-model:column-order (header values); headers missing from it follow in their own order
      currentColumnOrder: [...this.columnOrder],
      // column reordering: the dragged column's header value, its drop position among the visible columns, the pointer
      reorderColumn: null,
      dropIndex: null,
      dropIndicatorLeft: null,
      reorderPoint: {x: 0, y: 0},
      measuredRowHeight: null,
      scrollbarWidth: 0,
      selectColumnWidth: 0,
      currentPage: this.page,
      currentItemsPerPage: this.itemsPerPage,
      // own copy of v-model:filters, keyed by header value; filters of hidden columns are kept, but don't apply
      currentFilters: copyFilters(this.filters),
      // the header value of the select filter whose list is open
      openFilter: null,
      // keys (itemKey values, or the item objects themselves) of the selected rows
      selectedKeys: new Set(this.selected.map(item => this.rowKey(item))),
      // keys of the expanded rows (like selectedKeys), and the measured heights of their detail panels by row index
      expandedKeys: new Set(this.expanded.map(item => this.rowKey(item))),
      expandedHeights: {},
      // sticky columns: the left offset (px) of every sticky track, and the rows area's visible width
      stickyLefts: [],
      bodyWidth: 0
    }
  },
  emits: [
    'update:visibleColumns',
    'update:page',
    'update:itemsPerPage',
    'update:selected',
    'update:filters',
    'update:columnWidths',
    'update:columnOrder',
    'update:expanded',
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
    columnOrder: {
      type: Array,
      default () {
        return []
      }
    },
    columnWidths: {
      type: Object,
      default () {
        return {}
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    expandableRows: {
      type: Boolean,
      default: false
    },
    expanded: {
      type: Array,
      default () {
        return []
      }
    },
    expandIcon: {
      type: String,
      default: 'chevron-right'
    },
    expandOnClick: {
      type: Boolean,
      default: false
    },
    expandRowLabel: {
      type: String,
      default: 'Toggle row details'
    },
    filterable: {
      type: Boolean,
      default: false
    },
    filterDatePickerProps: {
      type: Object,
      default () {
        return {}
      }
    },
    filterLabels: {
      type: Object,
      default () {
        return {}
      }
    },
    filters: {
      type: Object,
      default () {
        return {}
      }
    },
    filterSelectIcon: {
      type: String,
      default: 'chevron-down'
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
    minColumnWidth: {
      type: Number,
      default: 48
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
    reorderableColumns: {
      type: Boolean,
      default: false
    },
    resizableColumns: {
      type: Boolean,
      default: false
    },
    resizeColumnLabel: {
      type: String,
      default: 'Resize column {label}'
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
    selectRowLabel: {
      type: String,
      default: 'Select row {row}'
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
    singleExpand: {
      type: Boolean,
      default: false
    },
    sortable: {
      type: Boolean,
      default: false
    },
    stickyColumns: {
      type: Number,
      default: 0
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
      default: 1100
    },
    visibleColumnsLabel: {
      type: String,
      default: 'Visible columns'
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
    columnsMenuAnchorStyle () {
      return {
        left: `${this.columnsMenuPoint.x}px`,
        top: `${this.columnsMenuPoint.y}px`
      }
    },
    // the headers in v-model:column-order; the ones it doesn't list follow, in the order of headers
    orderedHeaders () {
      const order = this.currentColumnOrder
      if (!order.length) {
        return this.headers
      }
      const rank = new Map(order.map((value, index) => [value, index]))
      return this.headers
        .map((header, index) => ({header, rank: rank.has(header.value) ? rank.get(header.value) : order.length + index}))
        .sort((a, b) => a.rank - b.rank)
        .map(entry => entry.header)
    },
    columns () {
      return this.toggleColumns ? this.orderedHeaders.filter(header => this.currentVisibleColumns.includes(header.value)) : this.orderedHeaders
    },
    reorderLabel () {
      return this.headers.find(header => header.value === this.reorderColumn)?.label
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
      // column filters: a row must match every active one
      const activeFilters = this.activeFilters
      if (activeFilters.length) {
        rows = rows.filter(row => activeFilters.every(header => this.matchesFilter(header, this.currentFilters[header.value], row.item)))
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
    currentFilterLabels () {
      return {
        ...DEFAULT_FILTER_LABELS,
        ...this.filterLabels
      }
    },
    booleanFilterButtons () {
      const labels = this.currentFilterLabels
      return ['any', 'yes', 'no'].map(name => ({name, label: labels[name]}))
    },
    // the visible filterable columns with a filter set
    activeFilters () {
      return this.columns.filter(header => this.isColumnFilterable(header) && !this.isEmptyFilter(this.currentFilters[header.value]))
    },
    // the distinct values of every visible select-filtered column (each element of an array cell), sorted
    columnValues () {
      const values = {}
      this.columns.filter(header => this.isColumnFilterable(header) && this.columnFilterType(header) === 'select' && !header.filterItems).forEach(header => {
        const set = new Set()
        this.items.forEach(item => {
          this.filterValues(item[header.value]).forEach(value => {
            if (value !== '') {
              set.add(value)
            }
          })
        })
        values[header.value] = [...set].sort((a, b) => a.localeCompare(b, undefined, {sensitivity: 'base', numeric: true}))
      })
      return values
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
    // the tracks before the data columns: the expand column, then the selection column
    leadingTracks () {
      return (this.expandableRows ? 1 : 0) + (this.selectableRows ? 1 : 0)
    },
    selectTrack () {
      return this.expandableRows ? 1 : 0
    },
    // sticky-columns counts the data columns; the expand and selection columns stick with them
    stickyTrackCount () {
      return this.stickyColumns > 0 ? this.leadingTracks + Math.min(this.stickyColumns, this.columns.length) : 0
    },
    // virtual scrolling with expandable rows: every row has its own size (an expanded one includes its panel)
    scrollerRows () {
      if (!this.expandableRows) {
        return this.rows
      }
      return this.rows.map(row => ({
        ...row,
        size: this.isRowExpanded(row.item) ? this.rowSize + (this.expandedHeights[row.key] ?? DEFAULT_EXPANDED_HEIGHT) : this.rowSize
      }))
    },
    // fixed minimum (measured) width for every column, extra space is shared proportionally
    gridTemplateColumns () {
      const columns = this.columns.map(header => {
        // a manual width is fixed, the others share the remaining space
        const manual = this.currentColumnWidths[header.value]
        if (manual) {
          return `${manual}px`
        }
        const width = this.measuredColumnWidths[header.value]
        return width ? `minmax(${width}px, ${width}fr)` : 'minmax(0, 1fr)'
      })
      // the selection column keeps its measured width
      if (this.selectableRows) {
        columns.unshift(this.selectColumnWidth ? `${this.selectColumnWidth}px` : 'max-content')
      }
      if (this.expandableRows) {
        columns.unshift(`${EXPAND_COLUMN_WIDTH}px`)
      }
      return columns.join(' ') || 'auto'
    },
    columnsMinWidth () {
      return this.columns.reduce((sum, header) => sum + (this.currentColumnWidths[header.value] || this.measuredColumnWidths[header.value] || 0), (this.selectableRows ? this.selectColumnWidth : 0) + (this.expandableRows ? EXPAND_COLUMN_WIDTH : 0))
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
      // the rows read the columns from a variable: changing them (e.g. while resizing) doesn't re-render every row
      const style = {
        '--bc-data-table-columns-min-width': `${this.columnsMinWidth}px`,
        '--bc-data-table-grid-columns': this.gridTemplateColumns,
        '--bc-data-table-body-width': this.bodyWidth ? `${this.bodyWidth}px` : '100%',
        // sticky cells stretch to the row's height (to cover what scrolls under them) and align their content themselves
        '--bc-data-table-y-align': this.yAlign,
        '--bc-data-table-x-justify': {left: 'flex-start', center: 'center', right: 'flex-end'}[this.xAlign]
      }
      // the sticky cells read their offsets from variables too
      this.stickyLefts.forEach((left, track) => {
        style[`--bc-data-table-sticky-${track}`] = `${left}px`
      })
      return style
    },
    headerRowStyle () {
      return {
        // with filters the cells fill the header's height: labels on top, filters below, the select-all checkbox centered
        alignItems: this.filterable ? 'stretch' : this.yAlign,
        // the body's vertical scrollbar takes this space next to the rows
        paddingRight: `${this.scrollbarWidth}px`,
        minWidth: `${this.columnsMinWidth + this.scrollbarWidth}px`
      }
    },
    // paginated rows aren't recycled, so they may grow taller than the measured height
    pagedRowStyle () {
      return {
        alignItems: this.yAlign,
        minHeight: `${this.rowSize}px`,
        // expandable: the cells on the first line, the detail panel on the second
        gridTemplateRows: this.expandableRows ? 'minmax(0, 1fr) auto' : null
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
        this.resizingColumn ? `${baseCss}-resizing` : null,
        this.reorderColumn ? `${baseCss}-reordering` : null,
        this.stickyTrackCount ? `${baseCss}-has-sticky` : null,
        this.filterable ? `${baseCss}-filterable` : null,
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
      this.$nextTick(() => {
        this.measure()
        this.observeSticky()
      })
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
    currentFilters () {
      this.setPage(0)
    },
    // v-model:filters changed by the parent
    filters (value) {
      if (JSON.stringify(value || {}) !== JSON.stringify(this.currentFilters)) {
        this.currentFilters = copyFilters(value)
      }
    },
    sortKey () {
      this.setPage(0)
    },
    sortDirection () {
      this.setPage(0)
    },
    // v-model:column-order changed by the parent (ignored while dragging)
    columnOrder (value) {
      if (!this.reorderColumn && JSON.stringify(value || []) !== JSON.stringify(this.currentColumnOrder)) {
        this.currentColumnOrder = [...value]
      }
    },
    // v-model:column-widths changed by the parent (ignored while dragging)
    columnWidths (value) {
      if (!this.resizingColumn && JSON.stringify(value || {}) !== JSON.stringify(this.currentColumnWidths)) {
        this.currentColumnWidths = {...value}
      }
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
    // v-model:expanded changed by the parent
    expanded (value) {
      const keys = value.map(item => this.rowKey(item))
      if (keys.length !== this.expandedKeys.size || keys.some(key => !this.expandedKeys.has(key))) {
        this.expandedKeys = new Set(keys)
      }
    },
    stickyTrackCount () {
      this.$nextTick(this.observeSticky)
    },
    // drop the selected keys whose rows are gone (e.g. items reloaded without an item-key)
    items () {
      const keys = new Set(this.items.map(item => this.rowKey(item)))
      const kept = [...this.selectedKeys].filter(key => keys.has(key))
      if (kept.length !== this.selectedKeys.size) {
        this.selectedKeys = new Set(kept)
        this.emitSelected()
      }
      const keptExpanded = [...this.expandedKeys].filter(key => keys.has(key))
      if (keptExpanded.length !== this.expandedKeys.size) {
        this.expandedKeys = new Set(keptExpanded)
        this.emitExpanded()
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
    this.$nextTick(() => this.hideScrollerHelpers(this.$el))
  },
  updated () {
    this.syncFilterInputs()
    this.hideScrollerHelpers(this.$el)
  },
  beforeUnmount () {
    this.resizeObserver?.disconnect()
    this.stickyObserver?.disconnect()
    this.panelObserver?.disconnect()
    cancelAnimationFrame(this.reorderScrollFrame)
  },
  methods: {
    // the row checkboxes' names: select-row-label with {row}, the row's number among the data rows
    rowSelectLabel (number) {
      return this.selectRowLabel.replace('{row}', number)
    },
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
      $el.style.maxWidth = `${parentWidth - parentPaddingRight - parentPaddingLeft}px`
      $el.classList.remove('hidden')
      // the measuring grid changes size when its content (fonts, slots, data) does; the scroller when its scrollbar appears
      this.resizeObserver = new ResizeObserver(() => this.measure())
      this.resizeObserver.observe(this.$refs.measure)
      this.observeBody()
      this.observeSticky()
      this.syncFilterInputs()
    },
    // the header can't be scrolled by the user (overflow: hidden), it mirrors the rows' horizontal scroll
    syncHeaderScroll ($event) {
      if (this.$refs.header) {
        this.$refs.header.scrollLeft = $event.target.scrollLeft
      }
      // the last sticky column casts a shadow once the rows are scrolled sideways; an attribute, not a class binding, so
      // scrolling never re-renders the table
      this.$el.toggleAttribute('data-scrolled-x', $event.target.scrollLeft > 0)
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
      if (JSON.stringify(widths) !== JSON.stringify(this.measuredColumnWidths)) {
        this.measuredColumnWidths = widths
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
      this.bodyWidth = body ? body.clientWidth : 0
      this.measureSticky()
    },
    // sticky columns: each offset is the width of the header cells before it (the header has the rows' tracks); not
    // offsetLeft, which includes the shift of a cell that is stuck while scrolled
    measureSticky () {
      const row = this.$refs.header?.firstElementChild
      const cells = row ? [...row.querySelectorAll(':scope > [role="columnheader"]')].slice(0, this.stickyTrackCount) : []
      let left = 0
      const lefts = cells.map(cell => {
        const offset = left
        left += cell.getBoundingClientRect().width
        return Math.round(offset * 100) / 100
      })
      if (lefts.join() !== this.stickyLefts.join()) {
        this.stickyLefts = lefts
      }
    },
    // the offsets change with the widths of the sticky header cells (resizing, filters, fonts)
    observeSticky () {
      this.stickyObserver?.disconnect()
      const row = this.$refs.header?.firstElementChild
      if (!row || !this.stickyTrackCount) {
        this.stickyLefts = []
        return
      }
      this.stickyObserver = this.stickyObserver || new ResizeObserver(() => this.measureSticky())
      ;[...row.querySelectorAll(':scope > [role="columnheader"]')].slice(0, this.stickyTrackCount).forEach(cell => this.stickyObserver.observe(cell))
      this.measureSticky()
    },
    stickyCellCssClasses (track) {
      if (track >= this.stickyTrackCount) {
        return null
      }
      return [
        `${this.baseCss}-sticky-cell`,
        track === this.stickyTrackCount - 1 ? `${this.baseCss}-sticky-cell-last` : null
      ]
    },
    // a fixed variable name per track: a changed offset doesn't re-render the rows
    stickyCellStyle (track) {
      return track < this.stickyTrackCount ? {left: `var(--bc-data-table-sticky-${track}, 0px)`} : null
    },
    // virtual rows have a fixed height: the measured one, plus the detail panel when expanded
    virtualRowStyle (row) {
      return {
        alignItems: this.yAlign,
        height: `${row.size || this.rowSize}px`,
        gridTemplateRows: this.expandableRows ? 'minmax(0, 1fr) auto' : null
      }
    },
    // row expansion
    isRowExpanded (item) {
      return this.expandableRows && this.expandedKeys.has(this.rowKey(item))
    },
    toggleRowExpanded (item) {
      this.setRowExpanded(item, !this.isRowExpanded(item))
    },
    // public: expands or collapses a row (single-expand collapses the others)
    setRowExpanded (item, expanded) {
      const key = this.rowKey(item)
      if (expanded) {
        if (this.singleExpand) {
          this.expandedKeys.clear()
        }
        this.expandedKeys.add(key)
      } else {
        this.expandedKeys.delete(key)
      }
      this.emitExpanded()
    },
    // public: collapses every row
    collapseRows () {
      if (this.expandedKeys.size) {
        this.expandedKeys.clear()
        this.emitExpanded()
      }
    },
    emitExpanded () {
      this.$emit('update:expanded', toRaw(this.items).filter(item => this.expandedKeys.has(this.rowKey(item))))
    },
    expandedPanelId (key) {
      return `${this.id}-expanded-${key}`
    },
    // virtual scrolling: the detail panels report their heights, which become part of their rows' sizes; the ref
    // function is called with null when the panel goes, and the closure knows which row it was
    observeExpandedPanel (el, key) {
      if (this.paginatedRows) {
        return
      }
      if (!this.panelObserver) {
        this.panelElements = new Map()
        this.panelKeys = new WeakMap()
        this.panelObserver = new ResizeObserver(entries => {
          const heights = {}
          entries.forEach(entry => {
            const rowKey = this.panelKeys.get(entry.target)
            const height = Math.ceil(entry.target.offsetHeight)
            if (rowKey !== undefined && height && this.expandedHeights[rowKey] !== height) {
              heights[rowKey] = height
            }
          })
          if (Object.keys(heights).length) {
            this.expandedHeights = {...this.expandedHeights, ...heights}
          }
        })
      }
      const previous = this.panelElements.get(key)
      if (previous && previous !== el) {
        this.panelObserver.unobserve(previous)
        this.panelElements.delete(key)
      }
      if (el) {
        this.panelElements.set(key, el)
        this.panelKeys.set(el, key)
        this.panelObserver.observe(el)
      }
    },
    // both arrows are always shown, the one of the column's current sort direction at full opacity
    sortIconCssClasses (key, direction) {
      return [
        `${this.baseCss}-sort-icon`,
        this.sortKey === key && this.sortDirection === direction ? `${this.baseCss}-sort-icon-active` : null
      ]
    },
    ariaSort (key) {
      return this.sortable && this.sortKey === key ? this.sortDirection : null
    },
    // opens the visible columns menu where the header was right-clicked (flipping and keeping it in the viewport is
    // the popover's job); the context menu key gives no pointer position, the menu then opens under the header's start
    showVisibleColumnsContextMenu ($event) {
      if (!this.toggleColumns) {
        return
      }
      const fromKeyboard = !$event.clientX && !$event.clientY
      const rect = this.$refs.header.getBoundingClientRect()
      this.columnsMenuPoint = fromKeyboard ? {x: rect.left, y: rect.bottom} : {x: $event.clientX, y: $event.clientY}
      // a menu that is open was just closed by this right click's pointerdown (an outside click): reopen it a tick later, at the new point
      this.columnsMenuVisible = false
      this.$nextTick(() => {
        this.columnsMenuVisible = true
      })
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
      if (this.expandOnClick) {
        this.toggleRowExpanded(item)
      }
      this.$emit('row-click', item)
    },
    isColumnFilterable (header) {
      return this.filterable && header.filterable !== false
    },
    columnFilterType (header) {
      return FILTER_TYPES.includes(header.filterType) ? header.filterType : 'text'
    },
    filterCssClasses (header) {
      return [
        `${this.baseCss}-filter`,
        `${this.baseCss}-filter-${this.columnFilterType(header)}`,
        'select-text',
        'cursor-auto',
        'mt-1'
      ]
    },
    // the values a select filter compares: the cell's text, or each element of an array cell
    filterValues (value) {
      return Array.isArray(value) ? value.map(element => this.cellText(element)) : [this.cellText(value)]
    },
    filterOptions (header) {
      return header.filterItems ? header.filterItems.map(value => String(value)) : (this.columnValues[header.value] || [])
    },
    isEmptyFilter (filter) {
      if (filter === null || filter === undefined) {
        return true
      }
      if (typeof filter === 'string') {
        return !filter.trim()
      }
      if (Array.isArray(filter)) {
        return !filter.length
      }
      if (typeof filter === 'object') {
        return (filter.min ?? null) === null && (filter.max ?? null) === null
      }
      return false
    },
    matchesFilter (header, filter, item) {
      const value = item[header.value]
      if (typeof header.filter === 'function') {
        return Boolean(header.filter(value, filter, item))
      }
      switch (this.columnFilterType(header)) {
        case 'number': {
          const number = this.sortValue(value, 'number')
          const min = filter.min ?? null
          const max = filter.max ?? null
          return typeof number === 'number' && (min === null || number >= min) && (max === null || number <= max)
        }
        case 'select':
          return this.filterValues(value).some(text => filter.includes(text))
        case 'date': {
          const date = this.filterDate(value)
          return date !== null && date >= filter[0] && date <= filter[filter.length - 1]
        }
        case 'boolean':
          return this.filterBoolean(value) === filter
        default:
          return this.cellText(value).toLowerCase().includes(String(filter).trim().toLowerCase())
      }
    },
    // a cell as an ISO date for the date filter: the date as written for strings starting with one
    // ('2015-08-03T11:36:29 -03:00' is 2015-08-03 wherever the table is viewed), the local date otherwise; null if none
    filterDate (value) {
      if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
        return null
      }
      const written = typeof value === 'string' ? value.trim().slice(0, 10) : null
      if (written && ISO_DATE.test(written)) {
        return written
      }
      const time = this.sortValue(value, 'date')
      return time === null ? null : toIso(new Date(time))
    },
    // a cell as true/false for the boolean filter, or null (empty or unknown: matches neither)
    filterBoolean (value) {
      if (typeof value === 'boolean') {
        return value
      }
      if (typeof value === 'number') {
        return value !== 0
      }
      const text = typeof value === 'string' ? value.trim().toLowerCase() : null
      return TRUE_TEXTS.includes(text) ? true : (FALSE_TEXTS.includes(text) ? false : null)
    },
    booleanFilterSelection (key) {
      const filter = this.currentFilters[key]
      return filter === true ? 'yes' : (filter === false ? 'no' : 'any')
    },
    setBooleanFilter (key, name) {
      this.setFilter(key, name === 'yes' ? true : (name === 'no' ? false : null))
    },
    // sets (or, when empty, removes) one column's filter and emits a new filters object
    setFilter (key, value) {
      const filters = copyFilters(this.currentFilters)
      if (this.isEmptyFilter(value)) {
        delete filters[key]
      } else {
        filters[key] = value
      }
      this.currentFilters = filters
      this.$emit('update:filters', copyFilters(filters))
    },
    filterBound (key, bound) {
      return this.currentFilters[key]?.[bound] ?? ''
    },
    setFilterBound (key, bound, text) {
      const filter = {...this.currentFilters[key]}
      const number = parseFloat(text)
      if (isNaN(number)) {
        delete filter[bound]
      } else {
        filter[bound] = number
      }
      this.setFilter(key, filter)
    },
    selectFilterText (key) {
      const selected = this.currentFilters[key]
      if (!Array.isArray(selected) || !selected.length) {
        return ''
      }
      return selected.length === 1 ? selected[0] : this.currentFilterLabels.selected.replace('{count}', selected.length)
    },
    isFilterOptionChecked (key, option) {
      const selected = this.currentFilters[key]
      return Array.isArray(selected) && selected.includes(option)
    },
    setFilterOption (key, option, checked) {
      const selected = Array.isArray(this.currentFilters[key]) ? this.currentFilters[key].filter(value => value !== option) : []
      if (checked) {
        selected.push(option)
      }
      this.setFilter(key, selected)
    },
    setFilterOpen (key, visible) {
      if (visible) {
        this.openFilter = key
      } else if (this.openFilter === key) {
        this.openFilter = null
      }
    },
    // pressing the field toggles the list, the clear icon only clears; pointerdown, not click: the field is a <label>
    onSelectFilterPointerDown (key, $event) {
      if ($event.target.closest('.bc-text-field-clear')) {
        return
      }
      this.setFilterOpen(key, this.openFilter !== key)
    },
    onSelectFilterKeyDown (key, $event) {
      // Enter/Space on the clear button are its click: they clear, they don't open the list
      if ($event.target.closest('.bc-text-field-clear')) {
        return
      }
      if (['Enter', ' ', 'ArrowDown'].includes($event.key)) {
        $event.preventDefault()
        this.setFilterOpen(key, true)
        // the panel is rendered a few ticks later (deferred teleport): then its first checkbox gets the focus
        setTimeout(() => {
          const panel = (this.$refs.filterPopovers || []).map(popover => popover.getPanelElement()).find(element => element)
          panel?.querySelector('input')?.focus({preventScroll: true})
        }, 50)
      } else if (['Backspace', 'Delete'].includes($event.key)) {
        $event.preventDefault()
        this.setFilter(key, [])
      }
    },
    // the text field doesn't pass attributes to its input: the select filters' inputs are made read-only here
    syncFilterInputs () {
      if (!this.filterable || !this.$el?.querySelectorAll) {
        return
      }
      this.$el.querySelectorAll(`.${this.baseCss}-filter-select input`).forEach(input => {
        input.readOnly = true
        input.setAttribute('aria-haspopup', 'dialog')
      })
    },
    // public: removes every column filter (also those of hidden columns)
    clearFilters () {
      this.openFilter = null
      if (Object.keys(this.currentFilters).length) {
        this.currentFilters = {}
        this.$emit('update:filters', {})
      }
    },
    isColumnResizable (header) {
      return this.resizableColumns && header.resizable !== false
    },
    setColumnWidth (key, width) {
      const value = Math.max(Math.round(width), this.minColumnWidth)
      if (value !== this.currentColumnWidths[key]) {
        this.currentColumnWidths = {...this.currentColumnWidths, [key]: value}
      }
    },
    emitColumnWidths () {
      this.$emit('update:columnWidths', {...this.currentColumnWidths})
    },
    // dragging a header's right edge: the column gets a fixed width that follows the pointer (captured, so the
    // drag goes on outside the handle and the click that ends it doesn't sort); the width starts from the rendered one
    startResize (header, $event) {
      if ($event.button !== 0) {
        return
      }
      $event.preventDefault()
      const handle = $event.currentTarget
      const startX = $event.clientX
      const startWidth = handle.parentElement.getBoundingClientRect().width
      const before = this.currentColumnWidths[header.value]
      this.resizingColumn = header.value
      handle.setPointerCapture($event.pointerId)
      const onMove = moveEvent => this.setColumnWidth(header.value, startWidth + moveEvent.clientX - startX)
      // after pointerup and pointercancel alike
      const onEnd = () => {
        handle.removeEventListener('pointermove', onMove)
        handle.removeEventListener('lostpointercapture', onEnd)
        this.resizingColumn = null
        if (this.currentColumnWidths[header.value] !== before) {
          this.emitColumnWidths()
        }
      }
      handle.addEventListener('pointermove', onMove)
      handle.addEventListener('lostpointercapture', onEnd)
    },
    // arrow keys on a focused handle: 10px steps, 50px with Shift
    onResizeKeyDown (header, $event) {
      if (!['ArrowLeft', 'ArrowRight'].includes($event.key)) {
        return
      }
      $event.preventDefault()
      const step = ($event.shiftKey ? 50 : 10) * ($event.key === 'ArrowLeft' ? -1 : 1)
      const width = $event.currentTarget.parentElement.getBoundingClientRect().width
      this.setColumnWidth(header.value, width + step)
      this.emitColumnWidths()
    },
    // back to the measured width
    resetColumnWidth (key) {
      if (this.currentColumnWidths[key]) {
        const widths = {...this.currentColumnWidths}
        delete widths[key]
        this.currentColumnWidths = widths
        this.emitColumnWidths()
      }
    },
    // public: every column back to its measured width
    resetColumnWidths () {
      if (Object.keys(this.currentColumnWidths).length) {
        this.currentColumnWidths = {}
        this.emitColumnWidths()
      }
    },
    // a click that ended a column drag doesn't sort
    onHeaderClick (header) {
      if (this.reorderClickBlocked) {
        return
      }
      if (this.sortable) {
        this.toggleSort(header.value)
      }
    },
    // column reordering: a press on a header (not on its filter or resize handle) becomes a drag once the pointer
    // moves REORDER_THRESHOLD px; the pointer is captured, so the drag goes on outside the header
    startReorder (header, $event) {
      if (!this.reorderableColumns || this.columns.indexOf(header) < this.stickyTrackCount - this.leadingTracks || $event.button !== 0 || $event.target.closest(`.${this.baseCss}-filter, .${this.baseCss}-resize-handle`)) {
        return
      }
      const cell = $event.currentTarget
      const startX = $event.clientX
      const startY = $event.clientY
      this.reorderClickBlocked = false
      cell.setPointerCapture($event.pointerId)
      const onMove = moveEvent => {
        if (!this.reorderColumn) {
          if (Math.abs(moveEvent.clientX - startX) < REORDER_THRESHOLD && Math.abs(moveEvent.clientY - startY) < REORDER_THRESHOLD) {
            return
          }
          this.reorderColumn = header.value
          // blocks the click ending the drag, whether it comes before or after lostpointercapture
          this.reorderClickBlocked = true
          this.reorderAutoScroll()
        }
        this.reorderPoint = {x: moveEvent.clientX, y: moveEvent.clientY}
        this.updateDropTarget()
      }
      const onEnd = () => {
        cell.removeEventListener('pointermove', onMove)
        cell.removeEventListener('lostpointercapture', onEnd)
        cancelAnimationFrame(this.reorderScrollFrame)
        if (this.reorderColumn) {
          // the click (if any) has come by then; a drag released outside the header has none
          setTimeout(() => {
            this.reorderClickBlocked = false
          })
          this.dropColumn(this.reorderColumn, this.dropIndex)
        }
        this.reorderColumn = null
        this.dropIndex = null
        this.dropIndicatorLeft = null
      }
      cell.addEventListener('pointermove', onMove)
      cell.addEventListener('lostpointercapture', onEnd)
    },
    // the gap nearest to the pointer, as an index into the visible columns (0: before the first, columns.length: after
    // the last); no indicator for the gaps on either side of the dragged column, dropping there changes nothing
    updateDropTarget () {
      const row = this.$refs.header?.firstElementChild
      if (!row) {
        return
      }
      const cells = [...row.querySelectorAll(':scope > [data-col]')]
      const x = this.reorderPoint.x
      let index = cells.findIndex(cell => {
        const rect = cell.getBoundingClientRect()
        return x < rect.left + rect.width / 2
      })
      if (index === -1) {
        index = cells.length
      }
      index = Math.max(index, this.stickyTrackCount - this.leadingTracks)
      const from = this.columns.findIndex(header => header.value === this.reorderColumn)
      if (index === from || index === from + 1) {
        this.dropIndex = null
        this.dropIndicatorLeft = null
        return
      }
      const rowLeft = row.getBoundingClientRect().left
      const edge = index < cells.length ? cells[index].getBoundingClientRect().left : cells[cells.length - 1].getBoundingClientRect().right
      this.dropIndex = index
      this.dropIndicatorLeft = edge - rowLeft
    },
    // while dragging near the table's left/right edge, scroll the rows (and with them the header), faster closer to it
    reorderAutoScroll () {
      const body = this.bodyEl()
      const container = this.$refs.header
      if (body && container && this.reorderColumn) {
        const rect = container.getBoundingClientRect()
        const x = this.reorderPoint.x
        let step = 0
        if (x < rect.left + REORDER_SCROLL_EDGE) {
          step = -Math.min(1, (rect.left + REORDER_SCROLL_EDGE - x) / REORDER_SCROLL_EDGE) * REORDER_SCROLL_STEP
        } else if (x > rect.right - REORDER_SCROLL_EDGE) {
          step = Math.min(1, (x - rect.right + REORDER_SCROLL_EDGE) / REORDER_SCROLL_EDGE) * REORDER_SCROLL_STEP
        }
        if (step) {
          const before = body.scrollLeft
          body.scrollLeft += step
          if (body.scrollLeft !== before) {
            container.scrollLeft = body.scrollLeft
            this.updateDropTarget()
          }
        }
      }
      this.reorderScrollFrame = requestAnimationFrame(this.reorderAutoScroll)
    },
    // moves a column before the visible column at index (after the last visible one for columns.length); the new order
    // lists every header, hidden ones keep their places
    dropColumn (value, index) {
      if (index === null || index === undefined) {
        return
      }
      const order = this.orderedHeaders.map(header => header.value).filter(key => key !== value)
      const target = this.columns[index]
      const last = this.columns[this.columns.length - 1]
      const position = target ? order.indexOf(target.value) : order.indexOf(last.value) + 1
      order.splice(position, 0, value)
      this.currentColumnOrder = order
      this.$emit('update:columnOrder', [...order])
    },
    // public: the columns in the order of headers again
    resetColumnOrder () {
      if (this.currentColumnOrder.length) {
        this.currentColumnOrder = []
        this.$emit('update:columnOrder', [])
      }
    },
    toggleColumn (column) {
      const visible = this.currentVisibleColumns.includes(column)
      // a new array, in the order of the columns
      const columns = this.orderedHeaders.map(header => header.value).filter(value => value === column ? !visible : this.currentVisibleColumns.includes(value))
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
  grid-template-columns: var(--bc-data-table-grid-columns);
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
  --bc-data-table-row-tint: var(--data-table-row-\:hover);
  background: var(--data-table-row-\:hover);
}

.bc-data-table.bc-data-table-zebra-rows .bc-data-table-table-body-row-even
{
  --bc-data-table-row-tint: var(--data-table-zebra-rows-even);
  background: var(--data-table-zebra-rows-even);
}

/* after zebra-rows and hover, with the same specificity */
.bc-data-table .bc-data-table-table-body-row.bc-data-table-table-body-row-selected
{
  --bc-data-table-row-tint: var(--data-table-row-selected);
  background: var(--data-table-row-selected);
}

/* dark theme: light tints instead of dark ones (the fallbacks serve copies of variables.css older than these variables) */
.bc-app-theme-dark .bc-data-table.bc-data-table-hoverable .bc-data-table-table-body-row:hover
{
  --bc-data-table-row-tint: var(--data-table-row-\:hover-dark, rgba(255, 255, 255, .11));
  background: var(--data-table-row-\:hover-dark, rgba(255, 255, 255, .11));
}

.bc-app-theme-dark .bc-data-table.bc-data-table-zebra-rows .bc-data-table-table-body-row-even
{
  --bc-data-table-row-tint: var(--data-table-zebra-rows-even-dark, rgba(255, 255, 255, .07));
  background: var(--data-table-zebra-rows-even-dark, rgba(255, 255, 255, .07));
}

.bc-app-theme-dark .bc-data-table .bc-data-table-table-body-row.bc-data-table-table-body-row-selected
{
  --bc-data-table-row-tint: var(--data-table-row-selected-dark, rgba(255, 255, 255, .15));
  background: var(--data-table-row-selected-dark, rgba(255, 255, 255, .15));
}

/* sticky columns: stay at their offset while the rest scrolls under them; opaque, with the row's tint painted on top,
   and as high as the row (the div raises the specificity above .bc-data-table-resizable-cell's position: relative) */
.bc-data-table div.bc-data-table-sticky-cell
{
  position: sticky;
  z-index: 1;
  align-self: stretch;
  background-color: var(--data-table-sticky-background, var(--card-background-light));
  background-image: linear-gradient(var(--bc-data-table-row-tint, transparent), var(--bc-data-table-row-tint, transparent));
}

.bc-app-theme-dark .bc-data-table div.bc-data-table-sticky-cell
{
  background-color: var(--data-table-sticky-background-dark, var(--card-background-dark));
}

/* stretched, a sticky cell aligns its content like the row aligns the other cells (a filterable header stretches every
   cell anyway, with the filter under the label) */
.bc-data-table .bc-data-table-table-body div.bc-data-table-sticky-cell,
.bc-data-table:not(.bc-data-table-filterable) .bc-data-table-table-header div.bc-data-table-sticky-cell
{
  display: flex;
  align-items: var(--bc-data-table-y-align, center);
  justify-content: var(--bc-data-table-x-justify, flex-start);
}

.bc-data-table .bc-data-table-table-body div.bc-data-table-sticky-cell:not(.bc-data-table-select-cell):not(.bc-data-table-expand-cell) > *
{
  flex: 1 1 auto;
  min-width: 0;
}

.bc-data-table div.bc-data-table-sticky-cell.bc-data-table-select-cell,
.bc-data-table div.bc-data-table-sticky-cell.bc-data-table-expand-cell
{
  align-items: center;
  justify-content: center;
}

.bc-data-table .bc-data-table-sticky-cell .bc-data-table-cell-text
{
  overflow: hidden;
  text-overflow: ellipsis;
}

/* a shadow on the last sticky column while the rows are scrolled sideways */
.bc-data-table .bc-data-table-sticky-cell-last
{
  transition: box-shadow .15s;
}

.bc-data-table[data-scrolled-x] .bc-data-table-sticky-cell-last
{
  box-shadow: 6px 0 6px -4px rgba(0, 0, 0, .25);
}

.bc-app-theme-dark .bc-data-table[data-scrolled-x] .bc-data-table-sticky-cell-last
{
  box-shadow: 6px 0 6px -4px rgba(0, 0, 0, .6);
}

/* the scroller clips its rows' wrapper, which would make it the sticky cells' scroll container */
.bc-data-table.bc-data-table-has-sticky .bc-data-table-table-body .vue-recycle-scroller__item-wrapper
{
  overflow: visible;
}

/* row expansion: the chevron button, turned down while the row is open */
.bc-data-table .bc-data-table-expand-cell
{
  display: flex;
  align-items: center;
  justify-content: center;
}

.bc-data-table .bc-data-table-expand-button
{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}

.bc-data-table .bc-data-table-expand-button:hover,
.bc-data-table .bc-data-table-expand-button:focus-visible
{
  background: rgba(0, 0, 0, .08);
  outline: none;
}

.bc-app-theme-dark .bc-data-table .bc-data-table-expand-button:hover,
.bc-app-theme-dark .bc-data-table .bc-data-table-expand-button:focus-visible
{
  background: rgba(255, 255, 255, .12);
}

.bc-data-table .bc-data-table-expand-button .bc-icon
{
  transition: transform .15s;
}

.bc-data-table .bc-data-table-expand-button-open .bc-icon
{
  transform: rotate(90deg);
}

/* the detail panel: the row's second line, as wide as the visible rows area and kept in view while scrolling sideways */
.bc-data-table .bc-data-table-expanded-panel
{
  grid-column: 1 / -1;
  position: sticky;
  left: 0;
  box-sizing: border-box;
  width: var(--bc-data-table-body-width, 100%);
  white-space: normal;
  cursor: auto;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-data-table .bc-data-table-expand-button .bc-icon,
  .bc-data-table .bc-data-table-sticky-cell-last
  {
    transition: none;
  }
}

/* the sort arrows, stacked: each icon box is cut to the chevron's height (the glyph overflows it, centered) */
.bc-data-table .bc-data-table-sort-icons .bc-data-table-sort-icon
{
  display: flex;
  align-items: center;
  justify-content: center;
  height: .4em;
  opacity: .3;
  transition: opacity .15s;
}

.bc-data-table .bc-data-table-sort-icons .bc-data-table-sort-icon-active
{
  opacity: 1;
}

/* column reordering: horizontal drags on a header move the column (vertical ones still scroll the page on touch) */
.bc-data-table .bc-data-table-reorderable-cell
{
  touch-action: pan-y;
}

.bc-data-table .bc-data-table-reorder-source
{
  opacity: .4;
}

.bc-data-table .bc-data-table-table-header-row
{
  position: relative;
}

.bc-data-table .bc-data-table-drop-indicator
{
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  margin-left: -1px;
  background: currentColor;
  pointer-events: none;
}

.bc-data-table .bc-data-table-drag-ghost
{
  position: fixed;
  z-index: 1300;
  transform: translate(12px, 8px);
  pointer-events: none;
  border-radius: 4px;
  border: 1px solid var(--border-color-light);
  background: var(--card-background-light);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .2);
  opacity: .95;
}

.bc-app-theme-dark .bc-data-table .bc-data-table-drag-ghost
{
  border-color: var(--border-color-dark);
  background: var(--card-background-dark);
}

.bc-data-table.bc-data-table-reordering,
.bc-data-table.bc-data-table-reordering *
{
  cursor: grabbing;
  user-select: none;
}

/* resizable columns: a manual width may be narrower than the content, which is clipped */
.bc-data-table .bc-data-table-resizable-cell
{
  position: relative;
  min-width: 0;
  overflow: hidden;
}

/* the drag handle on the header cell's right edge, a line shown on hover and focus */
.bc-data-table .bc-data-table-resize-handle
{
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 8px;
  cursor: col-resize;
  touch-action: none;
  outline: none;
}

.bc-data-table .bc-data-table-resize-handle::after
{
  content: '';
  position: absolute;
  top: 20%;
  right: 2px;
  bottom: 20%;
  width: 2px;
  border-radius: 1px;
  background: currentColor;
  opacity: 0;
  transition: opacity .15s;
}

.bc-data-table .bc-data-table-resizable-cell:hover .bc-data-table-resize-handle::after
{
  opacity: .25;
}

.bc-data-table .bc-data-table-resize-handle:hover::after,
.bc-data-table .bc-data-table-resize-handle:focus-visible::after,
.bc-data-table .bc-data-table-resize-handle-active::after
{
  opacity: .75;
}

/* while dragging: the resize cursor everywhere, no text selection */
.bc-data-table.bc-data-table-resizing,
.bc-data-table.bc-data-table-resizing *
{
  cursor: col-resize;
  user-select: none;
}

/* the invisible point the visible columns menu is anchored to */
.bc-data-table .bc-data-table-columns-menu-anchor
{
  position: fixed;
  width: 0;
  height: 0;
  pointer-events: none;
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

/* the filter inputs don't take the header's uppercase/bold text, and fit their column instead of widening it */
.bc-data-table .bc-data-table-filter
{
  min-width: 0;
  text-transform: none;
  font-weight: normal;
}

.bc-data-table .bc-data-table-filter-select input
{
  cursor: pointer;
  caret-color: transparent;
}

/* a filtered column is at least wide enough for its input (the inputs themselves aren't measured) */
.bc-data-table .bc-data-table-measure-filter-text,
.bc-data-table .bc-data-table-measure-filter-select
{
  min-width: 8rem;
}

.bc-data-table .bc-data-table-measure-filter-number,
.bc-data-table .bc-data-table-measure-filter-boolean
{
  min-width: 10rem;
}

/* room for a typed or picked range (two dates) */
.bc-data-table .bc-data-table-measure-filter-date
{
  min-width: 14rem;
}

.bc-data-table .bc-data-table-measure-grid .bc-data-table-table-cell
{
  overflow: visible;
}
</style>
