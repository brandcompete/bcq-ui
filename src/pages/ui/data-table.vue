<template>
  <bc-grid>
    <bc-grid-col :span="12">
      <flat-card v-if="ready">
        <toolbar sheet :margin="[]" :divider="false">
          <template v-slot:pinned>
            <bc-grid :gutter="1">
              <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
                <bc-dropdown label="change data source" :icon="$icons.grid" v-model:value="config.selectedGrid" :items="mapToDropdownArray(config.grids)" :visible-items="config.grids.length" />
              </bc-grid-col>
            </bc-grid>
          </template>
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.table" icon="table" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown icon="arrow-expand-vertical" v-model:value="config.height" label="height" :disabled="config.paginatedRows" :visible-items="config.heightOptions.length" :items="mapToDropdownArray(config.heightOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :disabled="!config.paginatedRows && !config.filterable" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :disabled="!config.paginatedRows && !config.filterable" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.keyboardNavigation" label="keyboard-navigation" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.loading" label="loading" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.text" icon="format-text" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="config.headersFontSize" label="headers-font-size" :visible-items="6" :items="mapToDropdownArray(getSizes)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.bold" v-model:value="config.headersFontWeight" label="headers-font-weight" :visible-items="config.headersFontWeightOptions.length" :items="mapToDropdownArray(config.headersFontWeightOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="config.itemsFontSize" label="items-font-size" :visible-items="6" :items="mapToDropdownArray(getSizes)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.xAlign" v-model:value="config.xAlign" label="x-align" :visible-items="getXAlign.length" :items="mapToDropdownArray(getXAlign)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.yAlign" v-model:value="config.yAlign" label="y-align" :visible-items="config.yAlignOptions.length" :items="mapToDropdownArray(config.yAlignOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.headersUppercase" label="headers-uppercase" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.rows" icon="table-row" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown icon="table-row-height" v-model:value="config.rowHeight" label="row-height" :visible-items="config.rowHeightOptions.length" :items="mapToDropdownArray(config.rowHeightOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown icon="checkbox-marked-outline" v-model:value="config.selectableRows" label="selectable-rows" :visible-items="config.selectableRowsOptions.length" :items="mapToDropdownArray(config.selectableRowsOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.wrapText" label="wrap-text" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.hoverable" label="hoverable" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.clickableRows" label="clickable-rows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.unselectableRows" label="unselectable-rows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.zebraRows" label="zebra-rows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.paginatedRows" label="paginated-rows" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.columns" icon="table-column" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.xAlign" v-model:value="config.stickyColumns" label="sticky-columns" :visible-items="config.stickyColumnsOptions.length" :items="mapToDropdownArray(config.stickyColumnsOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown icon="arrow-expand-horizontal" v-model:value="config.maxColumnWidth" label="max-column-width" :disabled="!config.wrapText" :visible-items="config.maxColumnWidthOptions.length" :items="mapToDropdownArray(config.maxColumnWidthOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown icon="arrow-collapse-horizontal" v-model:value="config.minColumnWidth" label="min-column-width" :disabled="!config.resizableColumns" :visible-items="config.minColumnWidthOptions.length" :items="mapToDropdownArray(config.minColumnWidthOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.resizableColumns" label="resizable-columns" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.reorderableColumns" label="reorderable-columns" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.toggleColumns" label="toggle-columns" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.storageKey" label="storage-key" :disabled="!config.toggleColumns" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.search" icon="magnify" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.filter" v-model:value="config.searchInputAlign" label="search-input-align" :disabled="!config.searchable" :items="mapToDropdownArray(config.searchInputAlignments)" :visible-items="config.searchInputAlignments.length" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.grid" v-model:value="config.searchInputGridSpan" label="search-input-grid-span" :disabled="!config.searchable" :visible-items="config.searchInputGridSpanOptions.length" :items="mapToDropdownArray(config.searchInputGridSpanOptions)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.searchInputClearable" label="search-input-clearable" :disabled="!config.searchable" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.searchable" label="searchable" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.filterable" label="filterable" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.sortable" label="sortable" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.dataTableDemo.expand" icon="arrow-expand-down" :class="['h-full', 'text-left']">
                <bc-grid :gutter="1">
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.animated" label="animated" :disabled="!config.expandableRows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.expandableRows" label="expandable-rows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.singleExpand" label="single-expand" :disabled="!config.expandableRows" :block="false" />
                  </bc-grid-col>
                  <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['align-content-end']">
                    <bc-checkbox v-model:checked="config.expandOnClick" label="expand-on-click" :disabled="!config.expandableRows" :block="false" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-btn block :icon-left="$icons.download" @click="$refs.table.exportCsv()">{{ getLang.exportCsv }}</bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-1']">
            <bc-card elevation="none">
              <bc-card-text>
                <bc-data-table
                  ref="table"
                  :animated="config.animated"
                  :loading="config.loading"
                  :max-column-width="parseInt(config.maxColumnWidth[0], 10)"
                  :wrap-text="config.wrapText"
                  @row-click="onRowClick"
                  @row-dblclick="onRowDblclick"
                  v-model:visible-columns="config.dataTable.visibleColumns"
                  :clickable-rows="config.clickableRows"
                  v-model:column-order="columnOrder"
                  @update:column-order="onColumnOrder"
                  v-model:column-widths="columnWidths"
                  @update:column-widths="onColumnWidths"
                  :color="config.color[0]"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :expandable-rows="config.expandableRows"
                  v-model:expanded="expandedRows"
                  @update:expanded="onExpanded"
                  :filterable="config.filterable"
                  v-model:filters="filters"
                  @update:filters="onFilters"
                  :headers="config.dataTable.headers"
                  :headers-font-size="config.headersFontSize[0]"
                  :headers-uppercase="config.headersUppercase"
                  :headers-font-weight="config.headersFontWeight[0]"
                  :height="config.height[0] === 'none' ? undefined : config.height[0]"
                  :hoverable="config.hoverable"
                  :expand-on-click="config.expandOnClick"
                  :icon-provider="config.iconProvider"
                  :items-font-size="config.itemsFontSize[0]"
                  :keyboard-navigation="config.keyboardNavigation"
                  :min-column-width="parseInt(config.minColumnWidth[0], 10)"
                  :row-height="config.rowHeight[0] === 'none' ? undefined : parseInt(config.rowHeight[0], 10)"
                  :unselectable-rows="config.unselectableRows"
                  :x-align="config.xAlign[0]"
                  :y-align="config.yAlign[0]"
                  :items="config.dataTable.items"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :no-matching-records-found-label="config.noMatchingRecordsFoundLabel"
                  :padding="config.padding"
                  :paginated-rows="config.paginatedRows"
                  v-model:page="config.page"
                  :reorderable-columns="config.reorderableColumns"
                  :resizable-columns="config.resizableColumns"
                  v-model:items-per-page="config.itemsPerPage"
                  :selectable-rows="config.selectableRows[0] === 'none' ? false : config.selectableRows[0]"
                  v-model:selected="selectedRows"
                  @update:selected="onSelected"
                  :searchable="config.searchable"
                  :searchable-icon="config.searchableIcon"
                  :searchable-label="config.searchableLabel"
                  :search-input-align="config.searchInputAlign[0]"
                  :search-input-clearable="config.searchInputClearable"
                  :search-input-grid-span="parseInt(config.searchInputGridSpan[0], 10)"
                  :single-expand="config.singleExpand"
                  :sortable="config.sortable"
                  :sticky-columns="parseInt(config.stickyColumns[0], 10)"
                  :storage-key="config.storageKey ? `bcq-demo-${config.selectedGrid[0]}` : undefined"
                  :toggle-columns="config.toggleColumns"
                  :variant="config.variant[0]"
                  :zebra-rows="config.zebraRows">
                  <template v-slot:header v-if="config.toggleColumns">
                    <bc-container v-text="getLang.rightClickTableHeaders" :class="['text-right', 'text-xs', 'uppercase', 'font-semibold', 'opacity-75', 'px-1']" />
                  </template>
<!--                  <template v-slot:footer>footer template</template>-->
                  <template v-slot:expanded="{ item }">
                    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'px-3', 'py-2', 'text-sm']">
                      <bc-container v-for="field in config.expandedFields" :key="field" v-show="item[field] !== undefined">
                        <bc-container :class="['text-xs', 'uppercase', 'opacity-60']" v-text="field" />
                        <bc-container v-text="item[field]" />
                      </bc-container>
                    </bc-container>
                  </template>
                  <template v-slot:first-name="slotProps">
                    <bc-text-field v-model:value="slotProps.data" />
                  </template>
                  <template v-slot:last-name="slotProps">
                    <bc-text-field v-model:value="slotProps.data" />
                  </template>
                  <template v-slot:image="slotProps">
                    <bc-lazy-image :src="`${slotProps.data}?${this.rnd()}`" aspect-ratio="1/1" :options="{ root: null, rootMargin: '0px', scrollMargin: '0px', threshold: 0.5 }" />
                  </template>
                </bc-data-table>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <!-- server-side mode with a real api; it is asked once the demo is scrolled into view -->
    <bc-grid-col :span="12" :class="['mb-4']" v-if="config">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.dataTableServerSide }}</bc-heading>
        <bc-container v-intersect="{ threshold: 0, onIntersect: onServerSideIntersect }" :class="['p-2']">
          <p :class="['text-sm', 'mb-2', 'opacity-70']">{{ getLang.dataTableServerSideText }}</p>
          <bc-grid :gutter="1" :class="['mb-2']">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.grid" v-model:value="serverSideMode" label="paginated-rows" :items="serverSideModes" :visible-items="serverSideModes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown icon="download-outline" v-model:value="serverSideRows" :label="serverSideMode[0] === 'pagination' ? 'items-per-page' : 'load-block-size'" :items="serverSideRowOptions" :visible-items="serverSideRowOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown icon="checkbox-marked-outline" v-model:value="serverSideSelectable" label="selectable-rows" :items="mapToDropdownArray(config.selectableRowsOptions)" :visible-items="config.selectableRowsOptions.length" />
            </bc-grid-col>
          </bc-grid>
          <bc-data-table
            v-if="serverSideVisible"
            :headers="cityHeaders"
            item-key="geoname_id"
            :height="serverSideMode[0] === 'pagination' ? undefined : '400px'"
            :load="loadCities"
            :items-per-page="serverSideRows[0]"
            @update:items-per-page="serverSideRows = [$event]"
            :load-block-size="serverSideRows[0]"
            :paginated-rows="serverSideMode[0] === 'pagination'"
            :sticky-columns="1"
            filterable
            hoverable
            reorderable-columns
            resizable-columns
            searchable
            :search-input-grid-span="12"
            :selectable-rows="serverSideSelectable[0] === 'none' ? false : serverSideSelectable[0]"
            sortable
            zebra-rows
            @load-error="onLoadError"
            @update:selected="onSelected" />
          <p :class="['text-xs', 'mt-2', 'opacity-70']">
            Data: <a href="https://www.geonames.org" target="_blank" rel="noopener" :class="['underline']">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" :class="['underline']">CC BY 4.0</a>), from the <a href="https://public.opendatasoft.com/explore/dataset/geonames-all-cities-with-a-population-1000/" target="_blank" rel="noopener" :class="['underline']">Opendatasoft</a> API
          </p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" v-if="config" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

const CITIES_URL = 'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/geonames-all-cities-with-a-population-1000/records'
// the api serves the first 10,000 rows of a result; there are about 6,300 cities of this size
const BIG_CITIES = 'population >= 100000'
// a value as a string of the api's query language
const quote = value => `"${String(value).replace(/[\\"]/g, '\\$&')}"`

export default {
  name: 'PageBcDataTable',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      ready: false,
      selectedRows: [],
      expandedRows: [],
      filters: {},
      columnWidths: {},
      columnOrder: [],
      serverSideVisible: false,
      serverSideMode: ['scrolling'],
      serverSideRows: [10],
      serverSideRowOptions: [10, 25, 50, 100].map(value => ({ value, label: String(value) })),
      serverSideSelectable: ['multiple'],
      serverSideModes: [
        { value: 'scrolling', label: 'virtual scrolling' },
        { value: 'pagination', label: 'pagination' }
      ],
      cityHeaders: [
        { value: 'name', label: 'City' },
        { value: 'cou_name_en', label: 'Country', filterType: 'select', filterItems: [] },
        { value: 'population', label: 'Population', filterType: 'number' },
        { value: 'timezone', label: 'Time zone' },
        { value: 'modification_date', label: 'Updated', filterType: 'date' }
      ],
      config: null
    }
  },
  watch: {
    'config.selectedGrid' () {
      this.getGridData()
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        data.config.selectedGrid = [data.config.grids[0]]
        this.config = data.config
      })
    },
    getGridData () {
      this.$http({url: this.config.selectedGrid[0]}).then(response => {
        this.config.dataTable = response.data
        this.ready = true
      })
    },
    onServerSideIntersect ({ isIntersecting }) {
      if (isIntersecting && !this.serverSideVisible) {
        this.serverSideVisible = true
        this.getCountries()
      }
    },
    fetchCities (params, options) {
      const url = `${CITIES_URL}?${new URLSearchParams(params)}`
      this.log('load', 'bc-data-table', params)
      return fetch(url, options).then(response => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        return response.json()
      })
    },
    // the table's query as the api's parameters, and its answer as { items, total }
    loadCities ({ page, itemsPerPage, sort, search, filters }, { signal }) {
      const where = [BIG_CITIES]
      if (search) {
        where.push(`search(name, cou_name_en, timezone, ${quote(search)})`)
      }
      if (filters.name) {
        where.push(`search(name, ${quote(filters.name)})`)
      }
      if (filters.timezone) {
        where.push(`search(timezone, ${quote(filters.timezone)})`)
      }
      if (filters.cou_name_en) {
        where.push(`cou_name_en in (${filters.cou_name_en.map(quote).join(', ')})`)
      }
      if (filters.population) {
        const { min, max } = filters.population
        where.push(...[min !== undefined ? `population >= ${min}` : null, max !== undefined ? `population <= ${max}` : null].filter(Boolean))
      }
      if (filters.modification_date) {
        const [start, end] = filters.modification_date
        where.push(`modification_date >= date'${start}' and modification_date <= date'${end || start}'`)
      }
      const order = sort ? `${sort.key} ${sort.direction === 'descending' ? 'desc' : 'asc'}` : 'population desc'
      return this.fetchCities({
        select: 'geoname_id, name, cou_name_en, population, timezone, modification_date',
        where: where.join(' and '),
        // the id last: rows with equal values keep one order across the pages
        order_by: `${order}, geoname_id`,
        limit: itemsPerPage,
        offset: page * itemsPerPage
      }, { signal }).then(data => ({
        items: data.results.map(city => ({ ...city, population: city.population.toLocaleString('en-US') })),
        total: data.total_count
      }))
    },
    // the country filter's list: the table itself only knows the countries of the loaded page
    getCountries () {
      this.fetchCities({ select: 'cou_name_en', where: BIG_CITIES, group_by: 'cou_name_en', limit: 300 }).then(data => {
        const countries = data.results.map(result => result.cou_name_en).filter(Boolean)
        this.cityHeaders = this.cityHeaders.map(header => header.value === 'cou_name_en' ? { ...header, filterItems: countries } : header)
      }).catch(this.onLoadError)
    },
    onLoadError (error) {
      this.log('@load-error', 'bc-data-table', { message: error.message })
    },
    onRowClick ($event) {
      this.log('@row-click', 'bc-data-table', $event)
    },
    onRowDblclick ($event) {
      this.log('@row-dblclick', 'bc-data-table', $event)
    },
    onFilters ($event) {
      this.log('@update:filters', 'bc-data-table', $event)
    },
    onColumnOrder ($event) {
      this.log('@update:column-order', 'bc-data-table', $event)
    },
    onColumnWidths ($event) {
      this.log('@update:column-widths', 'bc-data-table', $event)
    },
    onExpanded ($event) {
      this.log('@update:expanded', 'bc-data-table', {expandedRows: $event.length})
    },
    onSelected ($event) {
      this.log('@update:selected', 'bc-data-table', {selectedRows: $event.length})
    }
  }
}
</script>
