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
      <div role="table" :aria-rowcount="rowCount + (hasTotals ? 2 : 1)" :aria-busy="isLoading ? 'true' : null" :class="tableCssClasses" :style="tableStyle">
        <div ref="header" role="rowgroup" :class="theadCssClasses" @contextmenu.prevent="showVisibleColumnsContextMenu" @wheel.passive="onHeaderWheel" @scroll.passive="onHeaderScroll">
          <div role="row" aria-rowindex="1" :class="theadTrCssClasses" :style="headerRowStyle">
            <div v-if="expandableRows" role="columnheader" :class="[thCssClasses, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0, true)" @click.stop @dblclick.stop>
              <button v-if="!singleExpand" type="button" :aria-expanded="allRowsExpanded ? 'true' : 'false'" :aria-label="expandAllLabel" :class="[`${baseCss}-expand-button`, allRowsExpanded ? `${baseCss}-expand-button-open` : null]" @click="setAllRowsExpanded(!allRowsExpanded)">
                <bc-icon :name="expandIcon" :provider="iconProvider" />
              </button>
              <span v-else :class="['sr-only']">{{ expandRowLabel }}</span>
            </div>
            <div v-if="selectableRows" role="columnheader" :class="[thCssClasses, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack, true)" @click.stop @dblclick.stop>
              <bc-checkbox v-if="!singleSelect" :block="false" :checked="allRowsSelected" :indeterminate="someRowsSelected && !allRowsSelected" :icon-provider="iconProvider" :aria-label="selectAllLabel" @update:checked="setAllRowsSelected" />
            </div>
            <div role="columnheader" v-for="(header, index) in columns" :key="header.value" :aria-sort="ariaSort(header.value)" :class="[thCssClasses, sortable ? ['cursor-pointer', 'select-none'] : null, isColumnResizable(header) ? `${baseCss}-resizable-cell` : null, isColumnMovable(header) ? `${baseCss}-reorderable-cell` : null, isHeaderFocusable(header) ? `${baseCss}-focusable-cell` : null, reorderColumn === header.value ? `${baseCss}-reorder-source` : null, stickyCellCssClasses(leadingTracks + index), header.cssClasses || []]" :style="stickyCellStyle(leadingTracks + index, true)" :data-col="header.value" :tabindex="isHeaderFocusable(header) ? 0 : null" :aria-keyshortcuts="isColumnMovable(header) ? 'Alt+ArrowLeft Alt+ArrowRight' : null" @keydown="onHeaderKeyDown(header, $event)" @pointerdown="startReorder(header, $event)" @click="onHeaderClick(header)">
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
              <span v-if="isColumnResizable(header)" role="separator" aria-orientation="vertical" tabindex="0" :aria-label="resizeColumnLabel.replace('{label}', header.label)" :aria-valuenow="fixedColumnWidth(header) || measuredColumnWidths[header.value]" :aria-valuemin="minColumnWidth" :class="[`${baseCss}-resize-handle`, resizingColumn === header.value ? `${baseCss}-resize-handle-active` : null]" @pointerdown="startResize(header, $event)" @click.stop @dblclick.stop="resetColumnWidth(header.value)" @keydown="onResizeKeyDown(header, $event)" />
            </div>
            <!-- column reordering: where the dragged column would be dropped -->
            <span v-if="reorderColumn && dropIndicatorLeft !== null" :class="`${baseCss}-drop-indicator`" :style="{left: `${dropIndicatorLeft}px`}" aria-hidden="true" />
          </div>
        </div>
        <!-- pagination: only the current page's rows are rendered -->
        <div v-if="paged" ref="pagedBody" role="rowgroup" :tabindex="rowsNavigable && rows.length ? 0 : null" :inert="isLoading" @focusin="onRowsFocusIn" @focusout="onRowsFocusOut" @keydown="onRowsKeyDown" :class="tBodyCssClasses" @scroll.passive="syncHeaderScroll">
          <div role="row" v-for="(row, index) in pagedRows" :key="row.key" :aria-rowindex="rowsBefore + pageOffset + index + 2" :tabindex="rowsNavigable ? -1 : null" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null, isRowExpanded(row.item) ? `${baseCss}-table-body-row-expanded` : null]" :style="pagedRowStyle" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
            <div v-if="expandableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0)" @click.stop @dblclick.stop>
              <button type="button" :aria-expanded="isRowExpanded(row.item) ? 'true' : 'false'" :aria-controls="isRowExpanded(row.item) ? expandedPanelId(row.key) : null" :aria-label="expandRowLabel" :class="[`${baseCss}-expand-button`, isRowExpanded(row.item) ? `${baseCss}-expand-button-open` : null]" @click="toggleRowExpanded(row.item)">
                <bc-icon :name="expandIcon" :provider="iconProvider" />
              </button>
            </div>
            <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack)" @pointerdown="startRowSelect(pageOffset + index, $event)" @mousedown="onSelectMouseDown" @keydown="selectShiftKey = $event.shiftKey" @click.capture="onSelectCellClick(pageOffset + index, $event)" @click.stop @dblclick.stop>
              <bc-checkbox :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" :aria-label="rowSelectLabel(rowsBefore + pageOffset + index + 1)" @update:checked="onRowChecked(pageOffset + index, $event)" />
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
          <template v-if="!rows.length">
            <template v-if="isLoading">
              <!-- nothing to show yet: placeholder rows -->
              <div v-for="number in SKELETON_ROWS" :key="number" aria-hidden="true" :class="`${baseCss}-skeleton-row`" :style="{minHeight: `${rowSize}px`}">
                <div v-for="track in leadingTracks + columns.length" :key="track" :class="['p-1']"><bc-skeleton-loader height="10px" elevation="none" /></div>
              </div>
            </template>
            <slot v-else-if="!loadFailed" name="empty">
              <bc-container :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']">{{ noMatchingRecordsFoundLabel }}</bc-container>
            </slot>
          </template>
        </div>
        <!-- virtual scrolling: RecycleScroller (vue-virtual-scroller) must be registered globally by the host app -->
        <recycle-scroller
          v-else
          ref="scroller"
          role="rowgroup"
          key-field="key"
          skip-hover
          :emit-update="loadMode === 'blocks'"
          size-field="size"
          :items="scrollerRows"
          :item-size="expandableRows || wrapsText ? null : rowSize"
          :page-mode="!height"
          :style="height ? {height} : null"
          :tabindex="rowsNavigable && rows.length ? 0 : null"
          :inert="isLoading"
          :class="tBodyCssClasses"
          @focusin="onRowsFocusIn"
          @focusout="onRowsFocusOut"
          @keydown="onRowsKeyDown"
          @vue:updated="restoreFocus"
          @scroll.passive="syncHeaderScroll"
          @update="scheduleBlocks">
          <template v-slot="{item: row, index}">
            <div :ref="el => observeRow(el, row.item)" role="row" :aria-busy="isPlaceholder(row.item) ? 'true' : null" :aria-rowindex="index + 2" :tabindex="rowsNavigable ? -1 : null" :class="[tBodyTrCssClasses, zebraRows && index % 2 ? `${baseCss}-table-body-row-even` : null, selectableRows && isRowSelected(row.item) ? `${baseCss}-table-body-row-selected` : null, isRowExpanded(row.item) ? `${baseCss}-table-body-row-expanded` : null]" :style="virtualRowStyle(row)" @dblclick="onDblClick(row.item)" @click="onRowClick(row.item)">
              <div v-if="expandableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-expand-cell`, stickyCellCssClasses(0)]" :style="stickyCellStyle(0)" @click.stop @dblclick.stop>
                <button v-if="!isPlaceholder(row.item)" type="button" :aria-expanded="isRowExpanded(row.item) ? 'true' : 'false'" :aria-controls="isRowExpanded(row.item) ? expandedPanelId(row.key) : null" :aria-label="expandRowLabel" :class="[`${baseCss}-expand-button`, isRowExpanded(row.item) ? `${baseCss}-expand-button-open` : null]" @click="toggleRowExpanded(row.item)">
                  <bc-icon :name="expandIcon" :provider="iconProvider" />
                </button>
              </div>
              <div v-if="selectableRows" role="cell" :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`, stickyCellCssClasses(selectTrack)]" :style="stickyCellStyle(selectTrack)" @pointerdown="startRowSelect(index, $event)" @mousedown="onSelectMouseDown" @keydown="selectShiftKey = $event.shiftKey" @click.capture="onSelectCellClick(index, $event)" @click.stop @dblclick.stop>
                <bc-checkbox v-if="!isPlaceholder(row.item)" :block="false" :checked="isRowSelected(row.item)" :icon-provider="iconProvider" :aria-label="rowSelectLabel(index + 1)" @update:checked="onRowChecked(index, $event)" />
              </div>
              <div role="cell" v-for="(header, columnIndex) in columns" :key="header.value" :class="[tdCssClasses, stickyCellCssClasses(leadingTracks + columnIndex), header.cssClasses || [], row.item[header.value]?.cssClasses || []]" :style="stickyCellStyle(leadingTracks + columnIndex)" :data-col="header.value">
                <!-- load: a row that hasn't arrived yet -->
                <bc-skeleton-loader v-if="isPlaceholder(row.item)" height="10px" elevation="none" aria-hidden="true" />
                <slot v-else-if="cellSlot(header, row.item)" :name="cellSlot(header, row.item)" :data="row.item[header.value]" />
                <span v-else :class="`${baseCss}-cell-text`">{{ row.item[header.value] }}</span>
              </div>
              <!-- row expansion: the detail panel spans every column, under the cells -->
              <div v-if="expandableRows && isRowExpanded(row.item)" :ref="el => observeExpandedPanel(el, row.key)" :id="expandedPanelId(row.key)" role="cell" :aria-colspan="columns.length + leadingTracks" :class="[`${baseCss}-expanded-panel`]" @click.stop @dblclick.stop>
                <slot name="expanded" :item="row.item" :index="row.key" />
              </div>
            </div>
          </template>
          <template v-if="!rows.length" v-slot:after>
            <template v-if="isLoading">
              <!-- nothing to show yet: placeholder rows -->
              <div v-for="number in SKELETON_ROWS" :key="number" aria-hidden="true" :class="`${baseCss}-skeleton-row`" :style="{minHeight: `${rowSize}px`}">
                <div v-for="track in leadingTracks + columns.length" :key="track" :class="['p-1']"><bc-skeleton-loader height="10px" elevation="none" /></div>
              </div>
            </template>
            <slot v-else-if="!loadFailed" name="empty">
              <bc-container :class="['text-center', 'p-3', 'opacity-50', 'text-xs', 'uppercase', 'font-semibold']">{{ noMatchingRecordsFoundLabel }}</bc-container>
            </slot>
          </template>
        </recycle-scroller>
        <!-- totals: one row under the rows, scrolled sideways with them like the header -->
        <div v-if="hasTotals" ref="totals" role="rowgroup" :class="[`${baseCss}-totals`, makeFontSize(itemsFontSize), `text-${xAlign}`]" @wheel.passive="onHeaderWheel">
          <div role="row" :aria-rowindex="rowCount + 2" :class="`${baseCss}-totals-row`" :style="totalsRowStyle">
            <div v-for="track in leadingTracks" :key="track" role="cell" :class="[`${baseCss}-table-cell`, stickyCellCssClasses(track - 1)]" :style="stickyCellStyle(track - 1, true)" />
            <div v-for="(header, index) in columns" :key="header.value" role="cell" :class="[`${baseCss}-table-cell`, 'p-1', stickyCellCssClasses(leadingTracks + index), header.cssClasses || []]" :style="stickyCellStyle(leadingTracks + index, true)">
              <span :class="`${baseCss}-cell-text`"><span v-if="totals[header.value]?.label" :class="['opacity-60']">{{ totals[header.value].label }}&nbsp;</span>{{ totals[header.value]?.text }}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- loading over the rows shown so far; the header stays usable (sorting, filters) -->
      <div v-if="isLoading && rows.length" :class="`${baseCss}-loading`" :style="{top: `${headerHeight}px`}">
        <bc-loading-overlay contained visible :icon-provider="iconProvider" :labels="{loading: loadingLabel}" />
      </div>
      <span role="status" :class="['sr-only']">{{ isLoading && !rows.length ? loadingLabel : announcement }}</span>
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
          <div v-if="hasTotals" :class="[`${baseCss}-measure-row`, makeFontSize(itemsFontSize)]">
            <div v-if="selectableRows" />
            <div v-for="header in columns" :key="header.value" :class="['p-1', 'white-space-nowrap', `${baseCss}-measure-total`]">{{ totals[header.value]?.label }}&nbsp;{{ totals[header.value]?.text }}</div>
          </div>
          <div v-for="(item, index) in measuredItems" :key="index" :class="[`${baseCss}-measure-row`, makeFontSize(itemsFontSize)]">
            <div v-if="selectableRows" data-measure-cell :class="[`${baseCss}-table-cell`, `${baseCss}-select-cell`]">
              <bc-checkbox :block="false" :icon-provider="iconProvider" />
            </div>
            <div v-for="header in columns" :key="header.value" data-measure-cell :style="measureCellStyle(header, item)" :class="[tdCssClasses, header.cssClasses || [], item[header.value]?.cssClasses || []]">
              <slot v-if="cellSlot(header, item)" :name="cellSlot(header, item)" :data="item[header.value]" />
              <template v-else>{{ item[header.value] }}</template>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- load failed: the rows shown so far stay -->
    <div v-if="loadFailed" role="alert" :class="[`${baseCss}-load-error`, 'flex', 'flex-wrap', 'align-items-center', 'justify-content-center', 'gap-2', 'p-2', makeFontSize(itemsFontSize)]">
      <span v-text="loadErrorLabel" />
      <bc-btn size="sm" variant="outline" :color="color" :icon-provider="iconProvider" @click="retry">{{ retryLabel }}</bc-btn>
    </div>
    <div v-if="paged" :class="[`${baseCss}-pagination`, 'flex', 'flex-wrap', 'align-items-center', 'justify-content-between', 'gap-2', 'mt-2', makeFontSize(itemsFontSize)]">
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
              <div :class="['flex', 'align-items-center']">
                <bc-checkbox block :label="header.label" :checked="currentVisibleColumns.includes(header.value)" :icon-provider="iconProvider" :class="['text-sm', 'flex-1', 'min-w-0']" @update:checked="toggleColumn(header.value)" />
                <!-- aria-disabled instead of disabled: the button keeps the focus when its column arrives at the end -->
                <template v-if="reorderableColumns">
                  <button v-for="step in [-1, 1]" :key="step" type="button" :aria-label="(step < 0 ? moveUpLabel : moveDownLabel).replace('{label}', header.label)" :aria-disabled="canMoveInMenu(header, step) ? null : 'true'" :class="`${baseCss}-move-button`" @click="moveInMenu(header, step, $event)">
                    <bc-icon :name="step < 0 ? 'arrow-up' : 'arrow-down'" :provider="iconProvider" />
                  </button>
                </template>
              </div>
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
import BcBtn from '../btn/btn.vue'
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
import BcLoadingOverlay from '../loading-overlay/loading-overlay.vue'
import BcPager from '../pager/pager.vue'
import BcPopover from '../popover/popover.vue'
import BcSkeletonLoader from '../skeleton-loader/skeleton-loader.vue'
import BcTextField from '../text-field/text-field.vue'

/**
 * headers:
 * [{
 *  value: String,
 *  label: String,
 *  slot: String,
 *  cssClasses: String,
 *  width: Number, maxWidth: Number,
 *  sticky: Boolean | 'left' | 'right',
 *  reorderable: Boolean,
 *  aggregate: 'sum' | 'avg' | 'min' | 'max' | 'count' | Function(values, items), aggregateFormat: Function(value),
 *  exportValue: Function(value, item)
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
 * only the rows in (and near) the viewport are rendered. With wrap-text (the default) every rendered row is measured
 * and the others count with an estimated height; without it, or with row-height, all rows share one height. The column
 * widths are measured from the header and sample rows (the first rows plus, per column, the row with the longest
 * value) in a hidden max-content grid, up to max-column-width.
 */

// how many leading rows are always part of the measuring sample
const MEASURED_LEADING_ROWS = 20
// pointer movement (px) that turns a press on a header into a column drag; less is a click (sorting)
const REORDER_THRESHOLD = 5
// distance (px) from the table's left/right edge at which a column drag scrolls the table, and the fastest step per frame
const REORDER_SCROLL_EDGE = 40
const REORDER_SCROLL_STEP = 16
// the same for selecting rows by dragging, at the top/bottom edge
const SELECT_SCROLL_EDGE = 40
const SELECT_SCROLL_STEP = 16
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
// opening and closing a detail panel (ms)
const ANIMATION_DURATION = 200
// a scroll position counts as moving for this long (ms) after a scroll event, and as moved by the user for this long after
// a wheel, touch or key event
const SCROLLING_TIME = 150
const USER_SCROLL_TIME = 1500
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ']
// load: a change of the search or the filters waits this long (ms) for the next one
const LOAD_DELAY = 300
// load with virtual scrolling: the rows scrolled into view are requested at most this often (ms)
const BLOCKS_DELAY = 100
// load with virtual scrolling: stands for a row that hasn't arrived yet; every one is an object of its own, like the rows
class Placeholder {}
// placeholder rows while loading without any rows
const SKELETON_ROWS = 5
// the totals' texts, merged with the aggregate-labels prop
const DEFAULT_AGGREGATE_LABELS = {
  sum: 'Sum',
  avg: 'Avg',
  min: 'Min',
  max: 'Max',
  count: 'Count'
}
// texts starting like this run as a formula in spreadsheet programs; plain numbers and phone numbers don't matter
const FORMULA_PATTERN = /^[=+\-@\t\r]/
const PLAIN_NUMBER_PATTERN = /^[+-]?[\d\s().,-]+$/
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
    BcBtn,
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
    BcLoadingOverlay,
    BcPager,
    BcPopover,
    BcSkeletonLoader,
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
      // wrap-text: changes whenever a measured row height (rowHeights) differs from the one the scroller uses
      rowHeightsVersion: 0,
      // whether rows are being selected by dragging over their checkboxes
      selectingRows: false,
      SKELETON_ROWS,
      // load: the rows of the last answer, how many rows there are in all (null: not known yet) and come before them, the
      // totals sent along, and the state of the request (loading from the start, so a server renders placeholder rows)
      loadedItems: [],
      loadedTotal: null,
      loadedTotals: {},
      rowsBefore: 0,
      requesting: typeof this.load === 'function',
      loadFailed: false,
      // the loading overlay starts under the header
      headerHeight: 0,
      // read by screen readers, e.g. after moving a column with the keyboard
      announcement: '',
      // sticky columns: the offset (px) of every sticky track from its edge, null for the others, and the rows area's visible width
      stickyOffsets: [],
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
    'load-error',
    'row-click',
    'row-dblclick'
  ],
  props: {
    aggregateLabels: {
      type: Object,
      default () {
        return {}
      }
    },
    animated: {
      type: Boolean,
      default: true
    },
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
    expandAllLabel: {
      type: String,
      default: 'Toggle the details of all rows'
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
    keyboardNavigation: {
      type: Boolean,
      default: true
    },
    load: {
      type: Function
    },
    loadBlockSize: {
      type: Number,
      default: 50,
      validator: value => value > 0
    },
    loadErrorLabel: {
      type: String,
      default: 'The rows could not be loaded.'
    },
    loading: {
      type: Boolean,
      default: false
    },
    loadingLabel: {
      type: String,
      default: 'Loading'
    },
    maxColumnWidth: {
      type: Number,
      default: 320
    },
    minColumnWidth: {
      type: Number,
      default: 48
    },
    movedColumnLabel: {
      type: String,
      default: '{label}: column {position} of {total}'
    },
    moveDownLabel: {
      type: String,
      default: 'Move {label} down'
    },
    moveUpLabel: {
      type: String,
      default: 'Move {label} up'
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
    retryLabel: {
      type: String,
      default: 'Try again'
    },
    rowHeight: {
      type: Number
    },
    searchable: {
      type: Boolean,
      default: false
    },
    // Boolean first: the bare attribute means true
    selectableRows: {
      type: [Boolean, String],
      default: false,
      validator: value => typeof value === 'boolean' || ['multiple', 'single'].includes(value)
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
    storageKey: {
      type: String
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
    wrapText: {
      type: Boolean,
      default: true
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
    // load: the rows come in parts from the app, already searched, filtered and sorted
    remote () {
      return typeof this.load === 'function'
    },
    paged () {
      return this.paginatedRows
    },
    // load: page by page, or in blocks as they are scrolled into view
    loadMode () {
      return this.remote ? (this.paged ? 'pages' : 'blocks') : null
    },
    isLoading () {
      return this.loading || (this.remote && this.requesting)
    },
    sourceItems () {
      return this.remote ? this.loadedItems : this.items
    },
    // the rows on all pages
    rowCount () {
      return this.remote ? this.loadedTotal || 0 : this.rows.length
    },
    // what load gets: only what applies (no filters of hidden columns, no sorting while it is off)
    query () {
      const filters = {}
      this.activeFilters.forEach(header => {
        filters[header.value] = this.currentFilters[header.value]
      })
      return {
        page: this.paged ? this.currentPage : 0,
        itemsPerPage: this.paged ? this.currentItemsPerPage : this.loadBlockSize,
        sort: this.sortable && this.headers.some(header => header.value === this.sortKey) ? {key: this.sortKey, direction: this.sortDirection} : null,
        search: this.searchable ? (this.search || '').trim() : '',
        filters: copyFilters(filters)
      }
    },
    queryText () {
      return JSON.stringify(this.query)
    },
    // all items wrapped with a stable key (their index in items), as <recycle-scroller /> needs a key field
    keyedItems () {
      return this.sourceItems.map((item, index) => ({key: this.rowsBefore + index, item}))
    },
    rows () {
      let rows = this.keyedItems
      if (this.remote) {
        return rows
      }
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
    // rows without the ones still to come
    loadedRows () {
      return this.loadMode === 'blocks' ? this.rows.filter(row => !this.isPlaceholder(row.item)) : this.rows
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
        this.sourceItems.forEach(item => {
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
      return Math.max(Math.ceil(this.rowCount / this.currentItemsPerPage), 1)
    },
    // the current page's first row in rows, which is the page itself with load
    pageOffset () {
      return this.remote ? 0 : this.currentPage * this.currentItemsPerPage
    },
    pagedRows () {
      return this.remote ? this.rows : this.rows.slice(this.pageOffset, this.pageOffset + this.currentItemsPerPage)
    },
    pageInfo () {
      const first = this.rowsBefore + this.pageOffset
      return this.pageInfoLabel
        .replace('{from}', this.pagedRows.length ? first + 1 : 0)
        .replace('{to}', first + this.pagedRows.length)
        .replace('{total}', this.rowCount)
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
      const items = this.loadMode === 'blocks' ? this.loadedRows.map(row => row.item) : this.sourceItems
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
    // row-height keeps every row at one height, so its cells don't wrap
    wrapsText () {
      return this.wrapText && !this.rowHeight
    },
    singleSelect () {
      return this.selectableRows === 'single'
    },
    // the tracks before the data columns: the expand column, then the selection column
    leadingTracks () {
      return (this.expandableRows ? 1 : 0) + (this.selectableRows ? 1 : 0)
    },
    selectTrack () {
      return this.expandableRows ? 1 : 0
    },
    // the edge every track sticks to: 'left', 'right' or null. sticky-columns counts the leading data columns, headers can
    // set their own; the expand and selection columns stick with the left ones
    stickyTracks () {
      const columns = this.columns.map((header, index) => {
        if (header.sticky === 'right') {
          return 'right'
        }
        return index < this.stickyColumns || header.sticky ? 'left' : null
      })
      return [...Array(this.leadingTracks).fill(columns.includes('left') ? 'left' : null), ...columns]
    },
    hasSticky () {
      return this.stickyTracks.some(Boolean)
    },
    // the rows get a Tab stop and arrow keys if there is something to do with them
    rowsNavigable () {
      return this.keyboardNavigation && (this.clickableRows || !!this.selectableRows || this.expandableRows)
    },
    allRowsExpanded () {
      return this.expandableRows && this.loadedRows.length > 0 && this.loadedRows.every(row => this.isRowExpanded(row.item))
    },
    hasTotals () {
      return this.columns.some(header => header.aggregate)
    },
    // the totals of the rows matching the search and the filters (all pages), by header value: {label, text}
    totals () {
      const labels = {...DEFAULT_AGGREGATE_LABELS, ...this.aggregateLabels}
      const totals = {}
      this.columns.filter(header => header.aggregate).forEach(header => {
        // load: only the app knows the rows of the other pages
        if (this.remote) {
          const value = this.loadedTotals[header.value]
          if (value !== undefined && value !== null) {
            totals[header.value] = {
              label: labels[header.aggregate] || '',
              text: header.aggregateFormat ? header.aggregateFormat(value) : this.totalText(value)
            }
          }
          return
        }
        const values = this.rows.map(row => row.item[header.value])
        const custom = typeof header.aggregate === 'function'
        const value = custom ? header.aggregate(values, this.rows.map(row => row.item)) : this.aggregate(values, header.aggregate)
        totals[header.value] = {
          label: custom ? '' : labels[header.aggregate],
          text: header.aggregateFormat ? header.aggregateFormat(value) : this.totalText(value)
        }
      })
      return totals
    },
    totalsRowStyle () {
      return {
        alignItems: this.yAlign,
        paddingInlineEnd: `${this.scrollbarWidth}px`,
        minWidth: `${this.columnsMinWidth + this.scrollbarWidth}px`
      }
    },
    // virtual scrolling with wrapping cells or expandable rows: every row has its own size (an expanded one includes its panel)
    scrollerRows () {
      if (this.wrapsText) {
        return this.rowHeightsVersion >= 0 && this.rows.map(row => {
          const size = this.wrappedRowSize(row.item)
          // the same object while the size stays: the scroller re-renders the rows whose object changed
          let sized = this.sizedRows.get(row)
          if (!sized || sized.size !== size) {
            sized = {...row, size}
            this.sizedRows.set(row, sized)
          }
          return sized
        })
      }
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
        const fixed = this.fixedColumnWidth(header)
        if (fixed) {
          return `${fixed}px`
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
      return this.columns.reduce((sum, header) => sum + (this.fixedColumnWidth(header) || this.measuredColumnWidths[header.value] || 0), (this.selectableRows ? this.selectColumnWidth : 0) + (this.expandableRows ? EXPAND_COLUMN_WIDTH : 0))
    },
    // selection state of the rows matching the search (all pages)
    allRowsSelected () {
      return this.loadedRows.length > 0 && this.loadedRows.every(row => this.isRowSelected(row.item))
    },
    someRowsSelected () {
      return this.loadedRows.some(row => this.isRowSelected(row.item))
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
      this.stickyOffsets.forEach((offset, track) => {
        if (offset !== null) {
          style[`--bc-data-table-sticky-${track}`] = `${offset}px`
        }
      })
      return style
    },
    headerRowStyle () {
      return {
        // with filters the cells fill the header's height: labels on top, filters below, the select-all checkbox centered
        alignItems: this.filterable ? 'stretch' : this.yAlign,
        // the body's vertical scrollbar takes this space next to the rows
        paddingInlineEnd: `${this.scrollbarWidth}px`,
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
        this.paged ? null : (this.loadFailed ? `${this.baseCss}-load-failed` : 'overflow-hidden'),
        this.resizingColumn ? `${baseCss}-resizing` : null,
        this.reorderColumn ? `${baseCss}-reordering` : null,
        this.selectingRows ? `${baseCss}-selecting` : null,
        this.hasSticky ? `${baseCss}-has-sticky` : null,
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
        this.wrapsText ? `${this.baseCss}-table-body-wrap` : null,
        this.makeFontSize(this.itemsFontSize),
        `text-${this.xAlign}`
      ]
    },
    tdCssClasses () {
      return [
        `${this.baseCss}-table-cell`,
        this.wrapsText ? `${this.baseCss}-table-cell-wrap` : null,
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
    paged () {
      this.$nextTick(this.observeBody)
    },
    queryText () {
      this.scheduleLoad()
    },
    loadMode (value) {
      this.cancelLoad()
      this.loadedQuery = null
      this.loadedItems = []
      this.loadedTotal = null
      this.loadedTotals = {}
      this.rowsBefore = 0
      this.loadFailed = false
      if (value) {
        this.requestRows()
      }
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
    // another key (or headers that arrive later): the choice stored for it, after visible-columns changed along with it
    storageKey () {
      this.$nextTick(this.restoreVisibleColumns)
    },
    headers (value, before) {
      if (!before.length) {
        this.$nextTick(this.restoreVisibleColumns)
      }
    },
    toggleColumns () {
      this.restoreVisibleColumns()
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
        this.rememberSelected(value)
      }
    },
    // v-model:expanded changed by the parent
    expanded (value) {
      const keys = value.map(item => this.rowKey(item))
      if (keys.length !== this.expandedKeys.size || keys.some(key => !this.expandedKeys.has(key))) {
        this.expandedKeys = new Set(keys)
      }
    },
    stickyTracks () {
      this.$nextTick(this.observeSticky)
    },
    // the totals row takes part in the sideways scrolling
    hasTotals () {
      this.$nextTick(() => this.syncHeaderScroll({target: this.bodyEl()}))
    },
    // only one row can stay selected
    singleSelect (value) {
      if (value && this.selectedKeys.size > 1) {
        this.selectedKeys = new Set([...this.selectedKeys].slice(0, 1))
        this.emitSelected()
      }
    },
    // drop the selected keys whose rows are gone (e.g. items reloaded without an item-key); with load and an item-key they
    // are on another page
    sourceItems () {
      const keys = new Set(this.sourceItems.map(item => this.rowKey(item)))
      const kept = [...this.selectedKeys].filter(key => keys.has(key) || (this.remote && this.itemKey))
      if (kept.length !== this.selectedKeys.size) {
        this.selectedKeys = new Set(kept)
        this.emitSelected()
      }
      const keptExpanded = [...this.expandedKeys].filter(key => keys.has(key))
      if (keptExpanded.length !== this.expandedKeys.size) {
        this.expandedKeys = new Set(keptExpanded)
        this.emitExpanded()
      }
      // the measured heights of rows that are gone
      const heightKeys = new Set(this.sourceItems.map(item => this.rowHeightKey(item)))
      ;[...this.rowHeights.keys()].filter(key => !heightKeys.has(key)).forEach(key => this.rowHeights.delete(key))
    },
    // stay on an existing page when the rows shrink
    pageCount (value) {
      if (this.currentPage > value - 1) {
        this.setPage(value - 1)
      }
    }
  },
  created () {
    // wrap-text, not reactive (rowHeightsVersion is): the measured heights by row, {collapsed, expanded}, the scroller's
    // row objects, and the item every row element shows
    this.rowHeights = new Map()
    this.sizedRows = new WeakMap()
    this.rowItems = new WeakMap()
    // load: the selected items by key, also those of other pages
    this.selectedItems = new Map()
    this.rememberSelected(this.selected)
  },
  mounted () {
    // not earlier: a server renders without the stored columns
    this.restoreVisibleColumns()
    this.init()
    if (this.remote) {
      this.requestRows()
    }
    this.$nextTick(() => this.hideScrollerHelpers(this.$el))
  },
  updated () {
    this.syncFilterInputs()
    this.hideScrollerHelpers(this.$el)
  },
  beforeUnmount () {
    this.cancelLoad()
    this.resizeObserver?.disconnect()
    this.stickyObserver?.disconnect()
    this.panelObserver?.disconnect()
    this.rowObserver?.disconnect()
    this.endRowSelect()
    this.listenToScrolling(false)
    cancelAnimationFrame(this.reorderScrollFrame)
  },
  methods: {
    // load: asks for the rows once the query settles; one change can take several updates (a new search goes back to page 1)
    scheduleLoad () {
      if (!this.remote) {
        return
      }
      clearTimeout(this.loadTimer)
      // changed and changed back
      if (this.queryText === this.loadedQuery && !this.loadFailed) {
        return
      }
      const loaded = JSON.parse(this.loadedQuery || '{}')
      const typed = loaded.search !== this.query.search || JSON.stringify(loaded.filters) !== JSON.stringify(this.query.filters)
      this.loadTimer = setTimeout(() => this.requestRows(), typed ? LOAD_DELAY : 0)
    },
    // the first rows of a query: the current page, or a block (the first one, or on reloading the one in view)
    requestRows (block = 0) {
      this.cancelLoad()
      const controller = new AbortController()
      const blocks = this.loadMode === 'blocks'
      const query = JSON.parse(this.queryText)
      if (blocks) {
        query.page = block
      }
      this.loadController = controller
      this.loadedQuery = this.queryText
      this.requesting = true
      this.loadFailed = false
      return this.callLoad(query, controller, answer => {
        const before = query.page * query.itemsPerPage
        const total = answer.total ?? before + answer.items.length
        this.requesting = false
        this.rowsBefore = blocks ? 0 : before
        this.loadedTotal = total
        this.loadedTotals = answer.totals || {}
        if (blocks) {
          this.requestedBlocks = new Set([block])
          this.failedBlocks = new Set()
          this.loadedItems = this.withBlock([], before, answer.items, total)
          // another query's rows start at the top
          if (!block && this.height && this.bodyEl()) {
            this.bodyEl().scrollTop = 0
          }
          this.scheduleBlocks()
        } else {
          this.loadedItems = answer.items
          // there are fewer pages by now
          this.setPage(this.currentPage)
        }
      }, () => {
        this.requesting = false
      })
    },
    // answers and errors of requests that a newer one replaced are ignored
    callLoad (query, controller, onAnswer, onError) {
      // in a then: a function that throws counts as a failed request
      return Promise.resolve().then(() => this.load(query, {signal: controller.signal})).then(answer => {
        if (!Array.isArray(answer?.items)) {
          throw new TypeError('bc-data-table: load has to resolve with { items, total }')
        }
        if (!controller.signal.aborted) {
          onAnswer(answer)
        }
      }).catch(error => {
        if (!controller.signal.aborted) {
          onError()
          this.loadFailed = true
          this.$emit('load-error', error)
        }
      })
    },
    isPlaceholder (item) {
      return item instanceof Placeholder
    },
    // a copy of the rows with a block filled in, and placeholders for the ones still to come
    withBlock (rows, start, items, total) {
      return Array.from({length: total}, (row, index) => items[index - start] || rows[index] || Object.freeze(new Placeholder()))
    },
    // virtual scrolling: asks for the blocks of the rows in and near the view, not on every scroll event
    scheduleBlocks () {
      if (this.loadMode === 'blocks' && !this.blocksTimer) {
        this.blocksTimer = setTimeout(() => {
          this.blocksTimer = null
          this.requestBlocks()
        }, BLOCKS_DELAY)
      }
    },
    requestBlocks () {
      if (this.loadMode !== 'blocks' || this.requesting) {
        return
      }
      const indexes = this.renderedRows().map(row => this.rowIndexOf(row)).filter(index => this.rows[index] && this.isPlaceholder(this.rows[index].item))
      new Set(indexes.map(index => Math.floor(index / this.loadBlockSize))).forEach(block => {
        if (!this.requestedBlocks.has(block)) {
          this.requestBlock(block)
        }
      })
    },
    requestBlock (block) {
      const query = {...JSON.parse(this.loadedQuery), page: block}
      this.requestedBlocks.add(block)
      return this.callLoad(query, this.loadController, answer => {
        this.loadedTotal = answer.total ?? this.loadedTotal
        this.loadedItems = this.withBlock(toRaw(this.loadedItems), block * query.itemsPerPage, answer.items, this.loadedTotal)
      }, () => {
        // not asked for again until retry()
        this.failedBlocks.add(block)
      })
    },
    cancelLoad () {
      clearTimeout(this.loadTimer)
      clearTimeout(this.blocksTimer)
      this.blocksTimer = null
      this.loadController?.abort()
    },
    // the button under a failed request
    retry () {
      if (this.loadMode !== 'blocks' || !this.failedBlocks?.size) {
        this.reload()
        return
      }
      this.failedBlocks.forEach(block => this.requestedBlocks.delete(block))
      this.failedBlocks.clear()
      this.loadFailed = false
      this.requestBlocks()
    },
    // public: load the current page (or the rows in view) again, e.g. after changing a row on the server
    reload () {
      if (!this.remote) {
        return Promise.resolve()
      }
      const {top} = this.scrollArea()
      const first = this.loadMode === 'blocks' && this.rows.length ? this.renderedRows().filter(row => row.getBoundingClientRect().bottom > top).map(row => this.rowIndexOf(row)) : []
      return this.requestRows(first.length ? Math.floor(Math.min(...first) / this.loadBlockSize) : 0)
    },
    rememberSelected (items) {
      items.forEach(item => {
        const key = this.rowKey(item)
        if (this.selectedKeys.has(key)) {
          this.selectedItems.set(key, toRaw(item))
        }
      })
      ;[...this.selectedItems.keys()].filter(key => !this.selectedKeys.has(key)).forEach(key => this.selectedItems.delete(key))
    },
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
    // sum, avg, min, max (cells read as numbers, others are left out) or count (cells that aren't empty)
    aggregate (values, type) {
      if (type === 'count') {
        return values.filter(value => this.cellText(value).trim() !== '').length
      }
      const numbers = values.map(value => this.sortValue(value, 'number')).filter(value => value !== null)
      if (!numbers.length) {
        return type === 'sum' ? 0 : null
      }
      const sum = numbers.reduce((total, number) => total + number, 0)
      return {
        sum,
        avg: sum / numbers.length,
        // no Math.min(...numbers): too many arguments with a lot of rows
        min: numbers.reduce((min, number) => Math.min(min, number), Infinity),
        max: numbers.reduce((max, number) => Math.max(max, number), -Infinity)
      }[type]
    },
    // the format NUMBER_PATTERN reads; a fixed locale, so a server renders the same
    totalText (value) {
      return typeof value === 'number' ? value.toLocaleString('en-US', {maximumFractionDigits: 2}) : this.cellText(value)
    },
    // public: the visible columns of the rows matching the search and the filters (all pages, as sorted) as CSV text, also
    // downloaded unless download is false; selected: only the selected ones of these rows
    exportCsv ({fileName = 'table.csv', delimiter = ',', selected = false, download = true, escapeFormulas = true} = {}) {
      const field = text => {
        const safe = escapeFormulas && FORMULA_PATTERN.test(text) && !PLAIN_NUMBER_PATTERN.test(text) ? `'${text}` : text
        return safe.includes(delimiter) || /["\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
      }
      const items = selected && this.remote ? this.getSelectedRows() : this.loadedRows.map(row => row.item).filter(item => !selected || this.isRowSelected(item))
      const csv = [
        this.columns.map(header => field(this.cellText(header.label))),
        ...items.map(item => this.columns.map(header => {
          const value = item[header.value]
          return field(this.cellText(header.exportValue ? header.exportValue(value, item) : value))
        }))
      ].map(line => line.join(delimiter)).join('\r\n')
      if (download) {
        // the byte order mark: Excel reads the file as UTF-8
        const url = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}))
        const link = document.createElement('a')
        link.href = url
        link.download = fileName
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      return csv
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
      this.resizeObserver.observe(this.$refs.header)
      this.observeBody()
      this.observeSticky()
      this.syncFilterInputs()
      this.listenToScrolling(true)
    },
    // the header can't be scrolled by the user (overflow: hidden), it mirrors the rows' horizontal scroll; so do the totals
    syncHeaderScroll ($event) {
      const body = $event.target
      if (!body) {
        return
      }
      ;[this.$refs.header, this.$refs.totals].filter(Boolean).forEach(element => {
        element.scrollLeft = body.scrollLeft
      })
      this.updateScrollShadows(body)
    },
    // sticky columns cast a shadow while columns are scrolled under them; attributes, not class bindings, so scrolling
    // never re-renders the table (scrollLeft is negative in right-to-left pages)
    updateScrollShadows (body) {
      const scrolled = Math.abs(body.scrollLeft)
      this.$el.toggleAttribute('data-scrolled-x', scrolled > 0)
      this.$el.toggleAttribute('data-scrollable-x', scrolled + body.clientWidth < body.scrollWidth - 1)
    },
    // the browser scrolls the header to a focused cell or filter: the rows follow
    onHeaderScroll ($event) {
      const body = this.bodyEl()
      if (body && Math.abs(body.scrollLeft - $event.target.scrollLeft) >= 1) {
        body.scrollLeft = $event.target.scrollLeft
      }
    },
    isRtl () {
      return getComputedStyle(this.$el).direction === 'rtl'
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
      return this.paged ? this.$refs.pagedBody : this.$refs.scroller?.$el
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
      return this.itemKey && !this.isPlaceholder(item) ? item?.[this.itemKey] : toRaw(item)
    },
    isRowSelected (item) {
      return this.selectedKeys.has(this.rowKey(item))
    },
    setRowSelected (item, selected) {
      const key = this.rowKey(item)
      if (selected) {
        if (this.singleSelect) {
          this.selectedKeys.clear()
        }
        this.selectedKeys.add(key)
      } else {
        this.selectedKeys.delete(key)
      }
      this.emitSelected()
    },
    // (de)selects every row matching the search, on all pages
    setAllRowsSelected (selected) {
      this.loadedRows.forEach(row => {
        const key = this.rowKey(row.item)
        if (selected) {
          this.selectedKeys.add(key)
        } else {
          this.selectedKeys.delete(key)
        }
      })
      this.emitSelected()
    },
    // a row's checkbox changed; Shift+Space selects a range like a click with Shift
    onRowChecked (index, checked) {
      if (this.selectShiftKey) {
        this.selectRange(index, checked)
      } else {
        this.toggleRowSelected(index, checked)
      }
    },
    toggleRowSelected (index, selected) {
      const item = this.rows[index].item
      if (this.isPlaceholder(item)) {
        return
      }
      this.selectAnchor = this.rowKey(item)
      this.setRowSelected(item, selected)
    },
    // the rows (as sorted and filtered) between the last clicked one and this one all get this one's new state
    selectRange (index, selected) {
      if (this.isPlaceholder(this.rows[index].item)) {
        return
      }
      const anchor = this.singleSelect || this.selectAnchor === undefined ? -1 : this.rows.findIndex(row => this.rowKey(row.item) === this.selectAnchor)
      if (anchor > -1) {
        this.selectedKeys = this.withRange(this.selectedKeys, anchor, index, selected)
        this.selectAnchor = this.rowKey(this.rows[index].item)
        this.emitSelected()
      } else {
        this.toggleRowSelected(index, selected)
      }
    },
    // a copy of the selected keys with the rows from one index to another (in either direction) added or removed
    withRange (selectedKeys, from, to, selected) {
      const keys = new Set(selectedKeys)
      this.rows.slice(Math.min(from, to), Math.max(from, to) + 1).filter(row => !this.isPlaceholder(row.item)).forEach(row => {
        const key = this.rowKey(row.item)
        if (selected) {
          keys.add(key)
        } else {
          keys.delete(key)
        }
      })
      return keys
    },
    // Shift+click would extend the page's text selection
    onSelectMouseDown ($event) {
      if ($event.shiftKey) {
        $event.preventDefault()
      }
    },
    // the whole cell toggles the row, not only the checkbox; Shift+click is handled here because Firefox doesn't pass
    // it on from a label to its input
    onSelectCellClick (index, $event) {
      const selected = !this.isRowSelected(this.rows[index].item)
      if ($event.shiftKey && $event.detail > 0) {
        $event.preventDefault()
        $event.stopPropagation()
        this.selectRange(index, selected)
      } else if (!$event.target.closest('label')) {
        this.toggleRowSelected(index, selected)
      }
    },
    // dragging over the checkbox column gives the rows passed the first one's new state; back over a row restores it.
    // Mouse only: on touch the same movement scrolls
    startRowSelect (index, $event) {
      this.selectShiftKey = false
      if (this.singleSelect || $event.button !== 0 || $event.shiftKey || $event.pointerType !== 'mouse' || this.isPlaceholder(this.rows[index].item)) {
        return
      }
      this.endRowSelect()
      const rect = $event.currentTarget.getBoundingClientRect()
      this.rowSelect = {
        start: index,
        current: index,
        x: rect.left + rect.width / 2,
        y: $event.clientY,
        before: this.selectedKeys,
        selected: !this.isRowSelected(this.rows[index].item)
      }
      window.addEventListener('pointermove', this.onRowSelectMove)
      window.addEventListener('pointerup', this.endRowSelect)
      window.addEventListener('pointercancel', this.endRowSelect)
      window.addEventListener('keydown', this.onRowSelectKeyDown, true)
    },
    onRowSelectMove ($event) {
      this.rowSelect.y = $event.clientY
      this.updateRowSelect()
    },
    // Escape cancels the drag: the selection is what it was before
    onRowSelectKeyDown ($event) {
      if ($event.key === 'Escape' && this.selectingRows) {
        $event.preventDefault()
        $event.stopPropagation()
        this.rowSelect.cancelled = true
        this.selectedKeys = this.rowSelect.before
      }
    },
    updateRowSelect () {
      const drag = this.rowSelect
      if (drag.cancelled) {
        return
      }
      const index = this.rowIndexAt(drag.x, drag.y)
      if (index === null || index === drag.current) {
        return
      }
      drag.current = index
      this.selectedKeys = this.withRange(drag.before, drag.start, index, drag.selected)
      if (!this.selectingRows) {
        this.selectingRows = true
        this.rowSelectFrame = requestAnimationFrame(this.rowSelectAutoScroll)
      }
    },
    // the index (in rows) of the rendered row at a viewport point, kept inside the visible rows area
    rowIndexAt (x, y) {
      const body = this.bodyEl()
      const area = this.scrollArea()
      const rect = body.getBoundingClientRect()
      const top = Math.max(rect.top, area.top)
      const bottom = Math.min(rect.top + body.clientHeight, area.bottom)
      const element = document.elementFromPoint(x, Math.min(Math.max(y, top + 1), bottom - 1))
      const row = this.ownRow(element)
      return row ? this.rowIndexOf(row) : null
    },
    // while dragging near the top or bottom edge the rows scroll, faster the closer the pointer is
    rowSelectAutoScroll () {
      if (!this.selectingRows || this.rowSelect.cancelled) {
        return
      }
      const {element, top, bottom} = this.scrollArea()
      const y = this.rowSelect.y
      let step = 0
      if (y < top + SELECT_SCROLL_EDGE) {
        step = -Math.min(1, (top + SELECT_SCROLL_EDGE - y) / SELECT_SCROLL_EDGE) * SELECT_SCROLL_STEP
      } else if (y > bottom - SELECT_SCROLL_EDGE) {
        step = Math.min(1, (y - bottom + SELECT_SCROLL_EDGE) / SELECT_SCROLL_EDGE) * SELECT_SCROLL_STEP
      }
      if (step) {
        this.scrollRowsBy(element, step)
        this.updateRowSelect()
      }
      this.rowSelectFrame = requestAnimationFrame(this.rowSelectAutoScroll)
    },
    endRowSelect () {
      window.removeEventListener('pointermove', this.onRowSelectMove)
      window.removeEventListener('pointerup', this.endRowSelect)
      window.removeEventListener('pointercancel', this.endRowSelect)
      window.removeEventListener('keydown', this.onRowSelectKeyDown, true)
      cancelAnimationFrame(this.rowSelectFrame)
      if (this.selectingRows) {
        this.selectingRows = false
        if (!this.rowSelect.cancelled) {
          this.selectAnchor = this.rowKey(this.rows[this.rowSelect.current]?.item)
          this.emitSelected()
        }
        // the click ending a drag on the row it started from doesn't toggle that row again
        const block = clickEvent => {
          clickEvent.preventDefault()
          clickEvent.stopPropagation()
        }
        window.addEventListener('click', block, {capture: true, once: true})
        setTimeout(() => window.removeEventListener('click', block, {capture: true}))
      }
      this.rowSelect = null
    },
    // what scrolls the rows vertically (the rows area with height, else a scrolling parent or the page) and its visible part
    scrollArea () {
      let element = this.height && !this.paged ? this.bodyEl() : this.$el.parentElement
      if (element !== this.bodyEl()) {
        while (element && element !== document.body && !(/auto|scroll/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight)) {
          element = element.parentElement
        }
      }
      if (!element || element === document.body || element === document.documentElement) {
        return {element: document.scrollingElement, top: 0, bottom: window.innerHeight}
      }
      const rect = element.getBoundingClientRect()
      return {element, top: Math.max(rect.top, 0), bottom: Math.min(rect.top + element.clientHeight, window.innerHeight)}
    },
    // public: a new plain array of the selected items (the original objects, not reactive proxies), in the order of items; call it through a template ref
    getSelectedRows () {
      if (this.remote) {
        this.rememberSelected(this.sourceItems)
        return [...this.selectedKeys].map(key => this.selectedItems.get(key)).filter(Boolean)
      }
      return toRaw(this.sourceItems).filter(item => this.isRowSelected(item))
    },
    emitSelected () {
      this.$emit('update:selected', this.getSelectedRows())
    },
    setPage (page) {
      // load: before the first answer any page may exist
      const last = this.remote && this.loadedTotal === null ? Infinity : this.pageCount - 1
      const value = Math.min(Math.max(page, 0), last)
      if (value !== this.currentPage) {
        this.currentPage = value
        this.$emit('update:page', value)
      }
    },
    setItemsPerPage (itemsPerPage) {
      if (itemsPerPage > 0 && itemsPerPage !== this.currentItemsPerPage) {
        // keep the first row of the current page visible
        const firstRow = this.currentPage * this.currentItemsPerPage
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
          const width = Math.ceil(headerCells[index].getBoundingClientRect().width)
          // load: every page is measured anew, columns that only grow don't jump back and forth
          widths[header.value] = this.remote ? Math.max(width, this.measuredColumnWidths[header.value] || 0) : width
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
      this.scrollbarWidth = body && this.height && !this.paged ? body.offsetWidth - body.clientWidth : 0
      this.bodyWidth = body ? body.clientWidth : 0
      this.headerHeight = this.$refs.header ? this.$refs.header.offsetHeight : 0
      if (body) {
        this.updateScrollShadows(body)
      }
      this.measureSticky()
    },
    // sticky columns: each offset is the width of the sticky header cells between it and its edge (the header has the rows'
    // tracks); not offsetLeft, which includes the shift of a cell that is stuck while scrolled
    measureSticky () {
      const cells = this.headerCells()
      const widths = cells.map(cell => cell.getBoundingClientRect().width)
      const sum = values => Math.round(values.reduce((total, width) => total + width, 0) * 100) / 100
      const offsets = this.hasSticky && cells.length === this.stickyTracks.length ? this.stickyTracks.map((edge, track) => {
        if (!edge) {
          return null
        }
        return sum(widths.filter((width, index) => this.stickyTracks[index] === edge && (edge === 'left' ? index < track : index > track)))
      }) : []
      if (offsets.join() !== this.stickyOffsets.join()) {
        this.stickyOffsets = offsets
      }
    },
    headerCells () {
      const row = this.$refs.header?.firstElementChild
      return row ? [...row.querySelectorAll(':scope > [role="columnheader"]')] : []
    },
    // the offsets change with the widths of the sticky header cells (resizing, filters, fonts)
    observeSticky () {
      this.stickyObserver?.disconnect()
      if (this.hasSticky) {
        this.stickyObserver = this.stickyObserver || new ResizeObserver(() => this.measureSticky())
        this.headerCells().filter((cell, track) => this.stickyTracks[track]).forEach(cell => this.stickyObserver.observe(cell))
      }
      this.measureSticky()
    },
    stickyCellCssClasses (track) {
      const edge = this.stickyTracks[track]
      if (!edge) {
        return null
      }
      // the one next to the scrolled columns casts the shadow
      const last = edge === 'left' ? this.stickyTracks.lastIndexOf('left') : this.stickyTracks.indexOf('right')
      return [
        `${this.baseCss}-sticky-cell`,
        track === last ? `${this.baseCss}-sticky-cell-last${edge === 'right' ? '-right' : ''}` : null
      ]
    },
    // a fixed variable name per track: a changed offset doesn't re-render the rows. The header and the totals are wider
    // than the rows by the vertical scrollbar
    stickyCellStyle (track, besideScrollbar = false) {
      const edge = this.stickyTracks[track]
      if (!edge) {
        return null
      }
      const offset = `var(--bc-data-table-sticky-${track}, 0px)`
      return edge === 'left' ? {insetInlineStart: offset} : {insetInlineEnd: besideScrollbar ? `calc(${offset} + ${this.scrollbarWidth}px)` : offset}
    },
    // the measured cells' width limit; custom cells (slots) only have one if their header sets it
    measureCellStyle (header, item) {
      const maxWidth = header.maxWidth || (this.wrapsText && !this.cellSlot(header, item) ? this.maxColumnWidth : null)
      return maxWidth ? {maxWidth: `${maxWidth}px`} : null
    },
    // wrap-text: measured heights are kept per row, so they survive sorting and filtering
    rowHeightKey (item) {
      return this.rowKey(item) ?? toRaw(item)
    },
    // the height the scroller uses for a row: the measured one, or an estimate until it was rendered
    wrappedRowSize (item, heights = this.rowHeights.get(this.rowHeightKey(item))) {
      const collapsed = Math.max(heights?.collapsed || 0, this.rowSize)
      return this.isRowExpanded(item) ? heights?.expanded || collapsed + DEFAULT_EXPANDED_HEIGHT : collapsed
    },
    // a ref function on the virtual rows, called on every render. A row that is new, or an element the scroller reuses for
    // another item, is measured right after rendering (before it is painted); the observer reports later changes
    observeRow (el, item) {
      if (!el || !this.wrapsText) {
        return
      }
      const raw = toRaw(item)
      if (this.rowItems.get(el) === raw) {
        return
      }
      this.rowObserver = this.rowObserver || new ResizeObserver(this.onRowsResize)
      this.rowItems.set(el, raw)
      this.rowObserver.observe(el)
      if (!this.newRows) {
        this.newRows = []
        this.$nextTick(() => {
          const rows = this.newRows
          this.newRows = null
          this.onRowsResize(rows)
        })
      }
      this.newRows.push({target: el})
    },
    onRowsResize (entries) {
      if (!this.wrapsText) {
        return
      }
      const measured = []
      let changed = false
      entries.forEach(({target}) => {
        const item = this.rowItems.get(target)
        const height = Math.round(target.getBoundingClientRect().height * 100) / 100
        if (!target.isConnected) {
          this.rowObserver.unobserve(target)
          this.rowItems.delete(target)
        }
        // no height: removed, or the table is hidden
        if (!item || !height) {
          return
        }
        const key = this.rowHeightKey(item)
        const heights = {...this.rowHeights.get(key), [this.isRowExpanded(item) ? 'expanded' : 'collapsed']: height}
        measured.push([key, heights])
        changed = changed || this.wrappedRowSize(item, heights) !== this.wrappedRowSize(item)
      })
      const apply = () => measured.forEach(([key, heights]) => this.rowHeights.set(key, heights))
      if (changed) {
        this.keepScrollPosition(() => {
          apply()
          this.rowHeightsVersion++
        })
      } else {
        apply()
      }
    },
    // rows above the visible ones may turn out higher or lower than estimated: scrolls by the difference, so what the
    // user sees stays in place
    keepScrollPosition (change) {
      const {element, top} = this.scrollArea()
      const rows = this.renderedRows().filter(row => this.rowItems.has(row))
      // the first visible row, by the size the scroller has for it
      let anchor = null
      let anchorTop = Infinity
      rows.forEach(row => {
        const rowTop = row.getBoundingClientRect().top
        if (rowTop < anchorTop && rowTop + this.wrappedRowSize(this.rowItems.get(row)) > top) {
          anchor = row
          anchorTop = rowTop
        }
      })
      // from the sizes, not from the element: it may be parked if the rows above it grew a lot
      const index = anchor ? this.rowIndexOf(anchor) : 0
      const before = this.rowOffset(index)
      change()
      const shift = this.rowOffset(index) - before
      if (Math.abs(shift) >= .5 && !this.isScrolledByOthers()) {
        this.$nextTick(() => {
          element.scrollBy({top: shift, behavior: 'instant'})
          // now, not with the scroll event: the rows at the new position would be missing for a frame
          this.$refs.scroller?.updateVisibleItems(false)
        })
      }
    },
    // a smooth scroll (e.g. back to top) or a dragged scrollbar: correcting the position would stop it halfway, and the
    // shift isn't noticed while everything moves
    isScrolledByOthers () {
      const now = performance.now()
      return now - (this.scrolledAt || -Infinity) < SCROLLING_TIME && now - (this.userScrolledAt || -Infinity) > USER_SCROLL_TIME
    },
    onAnyScroll () {
      this.scrolledAt = performance.now()
    },
    onUserScroll ($event) {
      if ($event.type !== 'keydown' || SCROLL_KEYS.includes($event.key)) {
        this.userScrolledAt = performance.now()
      }
    },
    // the table's own scrolling, corrected like the user's
    scrollRowsBy (element, top) {
      this.userScrolledAt = performance.now()
      element.scrollBy({top, behavior: 'instant'})
    },
    listenToScrolling (on) {
      const method = on ? 'addEventListener' : 'removeEventListener'
      // captured: the scroll events of the page and of every scrolling parent
      window[method]('scroll', this.onAnyScroll, {capture: true, passive: true})
      ;['wheel', 'touchmove', 'keydown'].forEach(type => window[method](type, this.onUserScroll, {capture: true, passive: true}))
    },
    // where a row starts in the scroller
    rowOffset (index) {
      if (!this.expandableRows && !this.wrapsText) {
        return index * this.rowSize
      }
      return this.scrollerRows.slice(0, index).reduce((sum, row) => sum + row.size, 0)
    },
    // virtual rows have a fixed height (the measured one, plus the detail panel when expanded), unless their cells wrap
    virtualRowStyle (row) {
      return {
        alignItems: this.yAlign,
        [this.wrapsText ? 'minHeight' : 'height']: `${this.wrapsText ? this.rowSize : row.size || this.rowSize}px`,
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
      if (this.isPlaceholder(item)) {
        return
      }
      const key = this.rowKey(item)
      this.animateRows(() => {
        if (expanded) {
          if (this.singleExpand) {
            this.expandedKeys.clear()
          }
          this.expandedKeys.add(key)
        } else {
          this.expandedKeys.delete(key)
        }
      })
      this.emitExpanded()
    },
    // public: opens or closes the rows matching the search and the filters, on all pages
    setAllRowsExpanded (expanded) {
      if (expanded && this.singleExpand) {
        return
      }
      const keys = new Set(this.expandedKeys)
      this.loadedRows.forEach(row => {
        const key = this.rowKey(row.item)
        if (expanded) {
          keys.add(key)
        } else {
          keys.delete(key)
        }
      })
      this.expandedKeys = keys
      this.emitExpanded()
    },
    // the change is applied at once, then the rows that moved slide from their old places and new panels are uncovered:
    // only transforms, so the scroller's sizes don't change during the animation
    animateRows (change) {
      if (!this.animated || typeof this.$el.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        change()
        return
      }
      const panelOf = row => row.querySelector(`:scope > .${this.baseCss}-expanded-panel`)
      const before = new Map(this.renderedRows().map(row => [row, {
        index: row.getAttribute('aria-rowindex'),
        top: row.getBoundingClientRect().top,
        panel: panelOf(row)
      }]))
      change()
      this.$nextTick(() => {
        // the final heights now, not with the observers' next frame
        if (this.wrapsText && !this.paged) {
          this.onRowsResize(this.renderedRows().map(target => ({target})))
        } else if (this.panelElements) {
          this.measurePanels([...this.panelElements.values()])
        }
        this.$nextTick(() => {
          const options = {duration: ANIMATION_DURATION, easing: 'ease-out'}
          this.renderedRows().forEach(row => {
            const old = before.get(row)
            // a reused element shows another row now
            if (!old || old.index !== row.getAttribute('aria-rowindex')) {
              return
            }
            const shift = old.top - row.getBoundingClientRect().top
            if (Math.abs(shift) >= 1) {
              row.animate([{transform: `translateY(${shift}px)`}, {transform: 'none'}], options)
            }
            const panel = panelOf(row)
            if (panel && !old.panel) {
              panel.animate([{clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0)'}], options)
            }
          })
        })
      })
    },
    // this table's row elements on the page: not those of tables in detail panels, nor the unused ones the scroller
    // parks far above
    renderedRows () {
      const body = this.bodyEl()
      if (!body) {
        return []
      }
      const start = body.getBoundingClientRect().top - body.scrollTop
      return [...body.querySelectorAll(`.${this.baseCss}-table-body-row`)].filter(row => this.ownRow(row) === row && row.getBoundingClientRect().top - start > -5000)
    },
    // the row of this table an element is in (a table inside a detail panel has rows of its own)
    ownRow (element) {
      const body = this.bodyEl()
      let row = element?.closest(`.${this.baseCss}-table-body-row`)
      while (row && row.closest(`.${this.baseCss}-table-body`) !== body) {
        row = row.parentElement.closest(`.${this.baseCss}-table-body-row`)
      }
      return row || null
    },
    rowIndexOf (row) {
      return parseInt(row.getAttribute('aria-rowindex'), 10) - 2 - this.rowsBefore
    },
    // keyboard: the rows area is the Tab stop and hands the focus to a row; meanwhile it isn't one itself, so Shift+Tab
    // leaves the table. Set on the element: a binding would re-render the table on every focus change
    onRowsFocusIn ($event) {
      const body = this.bodyEl()
      this.focusedElement = $event.target
      if (!this.rowsNavigable) {
        return
      }
      if ($event.target === body) {
        // not when clicking a scrollbar or an empty area
        if (body.matches(':focus-visible')) {
          const rect = body.getBoundingClientRect()
          this.focusRow(this.activeRow ?? this.rowIndexAt(rect.left + rect.width / 2, -Infinity) ?? 0)
        }
        return
      }
      const row = this.ownRow($event.target)
      if (row) {
        this.activeRow = this.rowIndexOf(row)
        body.tabIndex = row === $event.target ? -1 : 0
      }
    },
    onRowsFocusOut ($event) {
      // later: an element that is only moved in the page loses the focus too, see restoreFocus()
      setTimeout(() => {
        if (this.focusedElement === $event.target && document.activeElement !== $event.target) {
          this.focusedElement = null
        }
      })
      if (this.rowsNavigable && this.bodyEl()) {
        this.bodyEl().tabIndex = 0
      }
    },
    // the scroller sorts its row elements a moment after scrolling, and a moved element loses the focus
    restoreFocus () {
      const element = this.focusedElement
      if (element?.isConnected && document.activeElement === document.body) {
        element.focus({preventScroll: true})
      }
    },
    onRowsKeyDown ($event) {
      // keys pressed in a cell's own controls are theirs
      if (!this.rowsNavigable || $event.ctrlKey || $event.metaKey || $event.altKey || this.ownRow($event.target) !== $event.target) {
        return
      }
      // the active row, not the element: the scroller may show another row in it by now
      const index = this.activeRow
      const item = this.rows[index]?.item
      if (!item) {
        return
      }
      const area = this.scrollArea()
      const page = Math.max(1, Math.floor((area.bottom - area.top) / this.rowSize) - 1)
      const targets = {
        ArrowDown: index + 1,
        ArrowUp: index - 1,
        PageDown: index + page,
        PageUp: index - page,
        Home: 0,
        End: this.rows.length - 1
      }
      const [open, close] = this.isRtl() ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
      if ($event.key in targets) {
        this.focusRow(targets[$event.key])
      } else if ($event.key === ' ' && this.selectableRows) {
        const selected = !this.isRowSelected(item)
        if ($event.shiftKey) {
          this.selectRange(index, selected)
        } else {
          this.toggleRowSelected(index, selected)
        }
      } else if ($event.key === 'Enter' && (this.clickableRows || this.expandOnClick)) {
        this.onRowClick(item)
      } else if (this.expandableRows && $event.key === open) {
        if (!this.isRowExpanded(item)) {
          this.setRowExpanded(item, true)
        }
      } else if (this.expandableRows && $event.key === close) {
        if (this.isRowExpanded(item)) {
          this.setRowExpanded(item, false)
        }
      } else {
        return
      }
      $event.preventDefault()
    },
    // focuses a row (kept on the current page), scrolling it into view first: the scroller renders it a moment later
    focusRow (index) {
      const first = this.paged ? this.pageOffset : 0
      const last = (this.paged ? this.pageOffset + this.pagedRows.length : this.rows.length) - 1
      this.activeRow = Math.max(first, Math.min(index, last))
      this.focusRendered(this.activeRow, 20)
    },
    focusRendered (index, attempts) {
      if (index !== this.activeRow) {
        return
      }
      const row = this.renderedRows().find(element => this.rowIndexOf(element) === index)
      if (row) {
        const rect = row.getBoundingClientRect()
        this.scrollIntoArea(rect.top, rect.bottom)
        row.focus({preventScroll: true})
      } else if (attempts > 0) {
        // again on every attempt: rows on the way there may turn out higher than estimated
        if (!this.paged) {
          const body = this.bodyEl()
          const start = body.getBoundingClientRect().top - body.scrollTop
          this.scrollIntoArea(start + this.rowOffset(index), start + this.rowOffset(index + 1))
        }
        requestAnimationFrame(() => this.focusRendered(index, attempts - 1))
      }
    },
    // scrolls just enough to show what lies between two viewport positions; its top wins if it is higher than the area
    scrollIntoArea (top, bottom) {
      const area = this.scrollArea()
      const shift = top < area.top ? top - area.top : Math.max(0, Math.min(bottom - area.bottom, top - area.top))
      if (shift) {
        this.scrollRowsBy(area.element, shift)
      }
    },
    // public: collapses every row
    collapseRows () {
      if (this.expandedKeys.size) {
        this.expandedKeys.clear()
        this.emitExpanded()
      }
    },
    emitExpanded () {
      this.$emit('update:expanded', toRaw(this.sourceItems).filter(item => this.expandedKeys.has(this.rowKey(item))))
    },
    expandedPanelId (key) {
      return `${this.id}-expanded-${key}`
    },
    measurePanels (panels) {
      const heights = {}
      panels.forEach(panel => {
        const key = this.panelKeys.get(panel)
        const height = Math.ceil(panel.offsetHeight)
        if (key !== undefined && height && this.expandedHeights[key] !== height) {
          heights[key] = height
        }
      })
      if (Object.keys(heights).length) {
        this.expandedHeights = {...this.expandedHeights, ...heights}
      }
    },
    // virtual scrolling: the detail panels report their heights, which become part of their rows' sizes; the ref
    // function is called with null when the panel goes, and the closure knows which row it was
    observeExpandedPanel (el, key) {
      // with wrap-text the panel is part of the measured row
      if (this.paged || this.wrapsText) {
        return
      }
      if (!this.panelObserver) {
        this.panelElements = new Map()
        this.panelKeys = new WeakMap()
        this.panelObserver = new ResizeObserver(entries => this.measurePanels(entries.map(entry => entry.target)))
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
      if (!this.isPlaceholder(item)) {
        this.$emit('row-dblclick', item)
      }
    },
    onRowClick (item) {
      if (this.isPlaceholder(item)) {
        return
      }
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
    // a width that isn't measured: the manual one, else the header's own
    fixedColumnWidth (header) {
      return this.currentColumnWidths[header.value] || header.width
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
      // the handle is on the left edge in right-to-left pages
      const direction = this.isRtl() ? -1 : 1
      const onMove = moveEvent => this.setColumnWidth(header.value, startWidth + (moveEvent.clientX - startX) * direction)
      // Escape: the width from before the drag
      const onKeyDown = this.onEscape(() => {
        handle.removeEventListener('pointermove', onMove)
        const widths = {...this.currentColumnWidths}
        if (before) {
          widths[header.value] = before
        } else {
          delete widths[header.value]
        }
        this.currentColumnWidths = widths
        this.blockNextHeaderClick()
        handle.releasePointerCapture($event.pointerId)
      })
      window.addEventListener('keydown', onKeyDown, true)
      // after pointerup and pointercancel alike
      const onEnd = () => {
        handle.removeEventListener('pointermove', onMove)
        handle.removeEventListener('lostpointercapture', onEnd)
        window.removeEventListener('keydown', onKeyDown, true)
        this.resizingColumn = null
        if (this.currentColumnWidths[header.value] !== before) {
          this.emitColumnWidths()
        }
      }
      handle.addEventListener('pointermove', onMove)
      handle.addEventListener('lostpointercapture', onEnd)
    },
    // a keydown listener for the time of a drag; the key doesn't close a dialog around the table
    onEscape (cancel) {
      return keyEvent => {
        if (keyEvent.key === 'Escape') {
          keyEvent.preventDefault()
          keyEvent.stopPropagation()
          cancel()
        }
      }
    },
    // after a cancelled drag the click still comes with the release of the button
    blockNextHeaderClick () {
      this.reorderClickBlocked = true
      window.addEventListener('pointerup', () => setTimeout(() => {
        this.reorderClickBlocked = false
      }), {once: true})
    },
    // arrow keys on a focused handle: 10px steps, 50px with Shift
    onResizeKeyDown (header, $event) {
      if (!['ArrowLeft', 'ArrowRight'].includes($event.key)) {
        return
      }
      $event.preventDefault()
      const step = ($event.shiftKey ? 50 : 10) * (($event.key === 'ArrowLeft') !== this.isRtl() ? -1 : 1)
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
    isHeaderFocusable (header) {
      return this.sortable || this.isColumnMovable(header)
    },
    // Enter or Space sorts by the focused header, Alt with the arrow keys moves its column
    onHeaderKeyDown (header, $event) {
      if ($event.target !== $event.currentTarget) {
        return
      }
      if (this.sortable && ['Enter', ' '].includes($event.key)) {
        $event.preventDefault()
        this.toggleSort(header.value)
      } else if ($event.altKey && ['ArrowLeft', 'ArrowRight'].includes($event.key) && this.isColumnMovable(header)) {
        $event.preventDefault()
        const index = this.columns.indexOf(header)
        const target = index + (($event.key === 'ArrowLeft') !== this.isRtl() ? -1 : 1)
        const [first, last] = this.movableRange(header)
        if (target < first || target > last) {
          return
        }
        const cell = $event.currentTarget
        this.dropColumn(header.value, target > index ? target + 1 : target)
        this.announceColumn(header, target, this.columns.length)
        // moving the element took the focus away
        this.$nextTick(() => cell.focus())
      }
    },
    announceColumn (header, index, total) {
      this.announcement = this.movedColumnLabel.replace('{label}', header.label).replace('{position}', index + 1).replace('{total}', total)
    },
    // pinned columns keep their places: reorderable: false, and sticky ones
    isColumnPinned (header) {
      const index = this.columns.indexOf(header)
      return header.reorderable === false || !!header.sticky || (index > -1 && index < this.stickyColumns)
    },
    isColumnMovable (header) {
      return this.reorderableColumns && !this.isColumnPinned(header)
    },
    // the visible columns' indexes a column can move to: up to the next pinned column on either side
    movableRange (header) {
      const index = this.columns.findIndex(column => column.value === header.value)
      let first = index
      let last = index
      while (first > 0 && !this.isColumnPinned(this.columns[first - 1])) {
        first--
      }
      while (last < this.columns.length - 1 && !this.isColumnPinned(this.columns[last + 1])) {
        last++
      }
      return [first, last]
    },
    // the visible columns menu lists every column, hidden ones too: up and down swap neighbours
    canMoveInMenu (header, step) {
      const neighbour = this.orderedHeaders[this.orderedHeaders.indexOf(header) + step]
      return !!neighbour && !this.isColumnPinned(header) && !this.isColumnPinned(neighbour)
    },
    moveInMenu (header, step, $event) {
      if (!this.canMoveInMenu(header, step)) {
        return
      }
      const button = $event.currentTarget
      const order = this.orderedHeaders.map(column => column.value)
      const index = order.indexOf(header.value)
      order.splice(index, 1)
      order.splice(index + step, 0, header.value)
      this.currentColumnOrder = order
      this.$emit('update:columnOrder', [...order])
      this.announceColumn(header, index + step, order.length)
      this.$nextTick(() => button.focus())
    },
    // column reordering: a press on a header (not on its filter or resize handle) becomes a drag once the pointer
    // moves REORDER_THRESHOLD px; the pointer is captured, so the drag goes on outside the header
    startReorder (header, $event) {
      if (!this.isColumnMovable(header) || $event.button !== 0 || $event.target.closest(`.${this.baseCss}-filter, .${this.baseCss}-resize-handle`)) {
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
      let cancelled = false
      const onKeyDown = this.onEscape(() => {
        cancelled = true
        this.blockNextHeaderClick()
        cell.releasePointerCapture($event.pointerId)
      })
      window.addEventListener('keydown', onKeyDown, true)
      const onEnd = () => {
        cell.removeEventListener('pointermove', onMove)
        cell.removeEventListener('lostpointercapture', onEnd)
        window.removeEventListener('keydown', onKeyDown, true)
        cancelAnimationFrame(this.reorderScrollFrame)
        if (this.reorderColumn && !cancelled) {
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
      const rtl = this.isRtl()
      let index = cells.findIndex(cell => {
        const rect = cell.getBoundingClientRect()
        const center = rect.left + rect.width / 2
        return rtl ? x > center : x < center
      })
      if (index === -1) {
        index = cells.length
      }
      const from = this.columns.findIndex(header => header.value === this.reorderColumn)
      const [first, last] = this.movableRange(this.columns[from])
      index = Math.max(first, Math.min(index, last + 1))
      if (index === from || index === from + 1) {
        this.dropIndex = null
        this.dropIndicatorLeft = null
        return
      }
      const rowLeft = row.getBoundingClientRect().left
      const edge = index < cells.length ? cells[index].getBoundingClientRect()[rtl ? 'right' : 'left'] : cells[cells.length - 1].getBoundingClientRect()[rtl ? 'left' : 'right']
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
      this.storeVisibleColumns()
      this.$emit('update:visibleColumns', columns)
    },
    // storage-key: an object, so more of the table's state can be added to it. columns are all headers of that time:
    // one added to the app later isn't taken for hidden
    storeVisibleColumns () {
      if (!this.storageKey) {
        return
      }
      try {
        localStorage.setItem(this.storageKey, JSON.stringify({
          visibleColumns: this.currentVisibleColumns,
          columns: this.headers.map(header => header.value)
        }))
      } catch {
        // storage blocked or full: the choice lasts until the page is left
      }
    },
    restoreVisibleColumns () {
      if (!this.storageKey || !this.toggleColumns || !this.headers.length) {
        return
      }
      let stored = null
      try {
        stored = JSON.parse(localStorage.getItem(this.storageKey))
      } catch {
        // storage blocked, or something else under this key
      }
      if (!Array.isArray(stored?.visibleColumns) || !Array.isArray(stored.columns)) {
        return
      }
      const columns = this.orderedHeaders.map(header => header.value).filter(value => {
        return (stored.columns.includes(value) ? stored.visibleColumns : this.currentVisibleColumns).includes(value)
      })
      if (columns.join() !== this.currentVisibleColumns.join()) {
        this.currentVisibleColumns = columns
        this.$emit('update:visibleColumns', columns)
      }
    }
  }
}
</script>
<style>
.bc-data-table .bc-data-table-table-header-row,
.bc-data-table .bc-data-table-table-body-row,
.bc-data-table .bc-data-table-totals-row,
.bc-data-table .bc-data-table-skeleton-row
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

/* the totals row, scrolled with the rows like the header */
.bc-data-table .bc-data-table-totals
{
  overflow: hidden;
  border-top: 1px solid var(--border-color-light);
  font-weight: 600;
}

.bc-app-theme-dark .bc-data-table .bc-data-table-totals
{
  border-color: var(--border-color-dark);
}

.bc-data-table .bc-data-table-skeleton-row
{
  align-items: center;
  opacity: .3;
}

/* the loading overlay's box: the rows, not the header */
.bc-data-table .bc-data-table-table-container
{
  position: relative;
}

.bc-data-table .bc-data-table-loading
{
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
}

/* a failed load: in view also below a long table (clip, unlike hidden, lets the message stick to the window) */
.bc-data-table.bc-data-table-load-failed
{
  overflow: clip;
}

.bc-data-table .bc-data-table-load-error
{
  position: sticky;
  bottom: 0;
  z-index: 1;
  background-color: var(--data-table-sticky-background);
}

.bc-app-theme-dark .bc-data-table .bc-data-table-load-error
{
  background-color: var(--data-table-sticky-background-dark);
}

/* keyboard focus on headers and rows, inside because the table clips its content; the rows area passes its focus on */
.bc-data-table .bc-data-table-table-body:focus,
.bc-data-table .bc-data-table-table-body-row:focus,
.bc-data-table .bc-data-table-focusable-cell:focus
{
  outline: none;
}

.bc-data-table .bc-data-table-focusable-cell:focus-visible
{
  outline: 2px solid currentColor;
  outline-offset: -2px;
}

/* over the sticky cells, which would cover an outline */
.bc-data-table .bc-data-table-table-body-row:focus-visible
{
  position: relative;
}

.bc-data-table .bc-data-table-table-body-row:focus-visible::after
{
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  border: 2px solid currentColor;
  pointer-events: none;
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

/* without wrap-text cells never wrap: every row has the same height */
.bc-data-table .bc-data-table-table-cell
{
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.bc-data-table .bc-data-table-table-cell-wrap
{
  white-space: normal;
  overflow-wrap: anywhere;
}

/* the table keeps the scroll position itself when rows get their measured height */
.bc-data-table .bc-data-table-table-body-wrap
{
  overflow-anchor: none;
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

.bc-data-table
{
  --bc-data-table-shadow-x: 6px;
}

[dir="rtl"] .bc-data-table
{
  --bc-data-table-shadow-x: -6px;
}

/* a shadow on the last sticky column while the rows are scrolled sideways */
.bc-data-table .bc-data-table-sticky-cell-last
{
  transition: box-shadow .15s;
}

.bc-data-table[data-scrolled-x] .bc-data-table-sticky-cell-last
{
  box-shadow: var(--bc-data-table-shadow-x) 0 6px -4px rgba(0, 0, 0, .25);
}

.bc-app-theme-dark .bc-data-table[data-scrolled-x] .bc-data-table-sticky-cell-last
{
  box-shadow: var(--bc-data-table-shadow-x) 0 6px -4px rgba(0, 0, 0, .6);
}

/* and on the first one stuck to the right edge while there is more to scroll to */
.bc-data-table .bc-data-table-sticky-cell-last-right
{
  transition: box-shadow .15s;
}

.bc-data-table[data-scrollable-x] .bc-data-table-sticky-cell-last-right
{
  box-shadow: calc(var(--bc-data-table-shadow-x) * -1) 0 6px -4px rgba(0, 0, 0, .25);
}

.bc-app-theme-dark .bc-data-table[data-scrollable-x] .bc-data-table-sticky-cell-last-right
{
  box-shadow: calc(var(--bc-data-table-shadow-x) * -1) 0 6px -4px rgba(0, 0, 0, .6);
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

/* the up and down buttons of the visible columns menu, which is teleported out of the table */
.bc-data-table-move-button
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

.bc-data-table-move-button:hover:not([aria-disabled]),
.bc-data-table-move-button:focus-visible
{
  background: rgba(0, 0, 0, .08);
  outline: none;
}

.bc-app-theme-dark .bc-data-table-move-button:hover:not([aria-disabled]),
.bc-app-theme-dark .bc-data-table-move-button:focus-visible
{
  background: rgba(255, 255, 255, .12);
}

.bc-data-table-move-button[aria-disabled]
{
  opacity: .3;
  cursor: default;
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
  inset-inline-start: 0;
  box-sizing: border-box;
  width: var(--bc-data-table-body-width, 100%);
  white-space: normal;
  cursor: auto;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-data-table .bc-data-table-expand-button .bc-icon,
  .bc-data-table .bc-data-table-sticky-cell-last,
  .bc-data-table .bc-data-table-sticky-cell-last-right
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
  inset-inline-end: 0;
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
  inset-inline-end: 2px;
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
  user-select: none;
}

/* while selecting rows by dragging: no text selection */
.bc-data-table.bc-data-table-selecting,
.bc-data-table.bc-data-table-selecting *
{
  user-select: none;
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

.bc-data-table .bc-data-table-measure-total
{
  font-weight: 600;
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
  white-space: nowrap;
  overflow: visible;
}
</style>
