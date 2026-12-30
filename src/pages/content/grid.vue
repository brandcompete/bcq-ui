<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :title="getLang.gridGutterAndAlignment">
        <!-- the settings open in a bottom sheet, so the boxes stay in view while changing them; the buttons are always shown -->
        <toolbar sheet :margin="['mb-4']" :divider="false">
          <template v-slot:pinned>
            <bc-grid :gutter="1">
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6">
                <bc-btn block roundness="sm" size="sm" color="discovery" :icon-left="$icons.add" @click="addRow">{{ getLang.gridAddRow }}</bc-btn>
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6">
                <bc-btn block roundness="sm" size="sm" color="discovery" :icon-left="$icons.add" @click="addBox">{{ getLang.gridAddBox }}</bc-btn>
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6">
                <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="boxCount === 1" @click="removeBox()">{{ getLang.gridRemoveBox }}</bc-btn>
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6">
                <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="rows.length === 1" @click="removeRow()">{{ getLang.gridRemoveRow }}</bc-btn>
              </bc-grid-col>
            </bc-grid>
          </template>
          <bc-grid :gutter="1">
            <!-- the props of bc-grid: they apply to every box -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.gridAllBoxes" icon="view-grid-outline" :class="['text-left']">
                <!-- five equal controls, which 12 columns can't give -->
                <!-- cols sizes every box, so it takes the boxes' own sizes away -->
                <bc-auto-grid :max-columns="5" min-item-width="150px" :gap="2">
                  <bc-dropdown :icon="$icons.size" :value="config.cols" label="cols" :items="mapToDropdownArray(config.colsOptions)" :visible-items="config.colsOptions.length" @update:value="setCols" />
                  <bc-dropdown :icon="$icons.size" v-model:value="config.gutter" label="gutter" :items="mapToDropdownArray(config.gutters)" :visible-items="config.gutters.length" />
                  <bc-dropdown :icon="$icons.variant" v-model:value="config.align" label="align" :items="mapToDropdownArray(config.aligns)" :visible-items="config.aligns.length" />
                  <bc-dropdown :icon="$icons.variant" v-model:value="config.justify" label="justify" :items="mapToDropdownArray(config.justifies)" :visible-items="config.justifies.length" />
                  <bc-dropdown :icon="$icons.expand" v-model:value="config.fill" label="fill" :items="mapToDropdownArray(config.fills)" :visible-items="config.fills.length" />
                </bc-auto-grid>
              </bc-fieldset>
            </bc-grid-col>
            <!-- the props of bc-grid-col: they apply to the selected box only -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-fieldset :legend="getLang.gridSelectedBox" icon="square-edit-outline" :badge="selectedBoxLabel" :class="['text-left']">
                <bc-grid :gutter="1">
                  <!-- a box is also selected by clicking it, unless hide-on hides it -->
                  <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.variant" v-model:value="selectedBoxValue" label="selected box" :items="boxItems" :visible-items="Math.min(boxItems.length, 8)" />
                  </bc-grid-col>
                  <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="selectedBox.span" label="span" :items="mapToDropdownArray(config.boxSpans)" :visible-items="8" />
                  </bc-grid-col>
                  <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.variant" v-model:value="selectedBox.align" label="align" :items="mapToDropdownArray(config.boxAligns)" :visible-items="config.boxAligns.length" />
                  </bc-grid-col>
                  <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="selectedBox.hideOn" label="hide-on" :items="mapToDropdownArray(config.hideOns)" :visible-items="config.hideOns.length" />
                  </bc-grid-col>
                  <!-- the screen sizes that override span -->
                  <bc-grid-col v-for="size in sizes.slice(1)" :key="size" :xl="2" :lg="2" :md="4" :sm="6" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="selectedBox[size]" :label="size" :items="mapToDropdownArray(config.spans)" :visible-items="8" />
                  </bc-grid-col>
                  <!-- offset and order, for every screen or from one screen size up -->
                  <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="screen" label="offset and order for" :items="mapToDropdownArray(config.screens)" :visible-items="config.screens.length" />
                  </bc-grid-col>
                  <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="selectedBox.offset[screen[0]]" :label="`offset (${screen[0]})`" :items="mapToDropdownArray(config.offsets)" :visible-items="config.offsets.length" />
                  </bc-grid-col>
                  <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
                    <bc-dropdown :icon="$icons.size" v-model:value="selectedBox.order[screen[0]]" :label="`order (${screen[0]})`" :items="mapToDropdownArray(config.orders)" :visible-items="config.orders.length" />
                  </bc-grid-col>
                </bc-grid>
              </bc-fieldset>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- one bc-grid per row; rows after the first take back the gutter's negative top margin with mt-<gutter> -->
        <bc-grid
          v-for="(row, rowIndex) in rows"
          :key="row.id"
          :cols="currentCols"
          :gutter="config.gutter[0]"
          :align="config.align[0]"
          :justify="config.justify[0]"
          :fill="config.fill[0] === 'true'"
          :class="[rowIndex && config.gutter[0] !== '0' ? `mt-${config.gutter[0]}` : null]">
          <bc-grid-col
            v-for="box in row.boxes"
            :key="box.id"
            v-bind="boxProps(box)">
            <!-- the box and its close button, positioned together inside the column's padding -->
            <div :class="['relative', 'h-full']">
              <!-- a box selects itself for the size dropdowns -->
              <button
                type="button"
                :aria-pressed="box.id === selectedId ? 'true' : 'false'"
                :title="getLang.gridSelectBox"
                :style="box.id === selectedId ? { outline: '2px solid currentColor', outlineOffset: '-5px' } : null"
                :class="[
                  `bg-${box.color}-500`,
                  'text-white',
                  box.padding,
                  'w-full',
                  'h-full',
                  'border-none',
                  'cursor-pointer',
                  'text-sm',
                  'text-center',
                  'border-round-sm',
                  'font-bold']"
                @click="selectedId = box.id">{{ boxLabel(box) }}</button>
              <!-- a sibling of the box, not inside it: a button can't hold another button -->
              <button
                v-if="boxCount > 1"
                type="button"
                :aria-label="getLang.gridRemoveBox"
                :title="getLang.gridRemoveBox"
                :class="['grid-demo-close', 'absolute', 'top-0', 'right-0', 'm-1', 'p-0', 'border-none', 'text-white', 'cursor-pointer', 'line-height-1']"
                @click="removeBox(box)">
                <bc-icon :name="$icons.clear" />
              </button>
            </div>
          </bc-grid-col>
        </bc-grid>
        <syntax-highlight :data="gridCode" language="xml" :title="getLang.gridGeneratedCode" :margin="[]" size="xs" highlight-plain-text :class="['mt-3']" />
      </flat-card>
      <flat-card :title="getLang.twelveColumnGrid">
        <bc-grid v-for="(row, rowIndex) in config.equalColumns" :key="rowIndex">
          <bc-grid-col v-for="(col, colIndex) in row.cols" :class="['p-1']">
            <bc-container :class="[
              `bg-${row.color}-${row.swatch}`,
              'text-white',
              'p-1',
              'text-sm',
              'select-none',
              'truncate',
              'text-center',
              'border-round-sm',
              'font-bold']" v-text="row.cols" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
      <!-- what the screen-size modifiers of bc-grid-col mean: a row per breakpoint, the ranges from grid.css -->
      <flat-card :title="getLang.gridBreakpoints">
        <bc-table-layout y-align="middle" :class="['grid-demo-breakpoints', 'text-sm']">
          <bc-table-layout-row :class="['font-semibold']">
            <bc-table-layout-cell v-for="column in config.breakpointColumns" :key="column" role="columnheader" :class="['p-2', 'opacity-70']">{{ column }}</bc-table-layout-cell>
          </bc-table-layout-row>
          <bc-table-layout-row v-for="breakpoint in config.breakpoints" :key="breakpoint.modifier">
            <bc-table-layout-cell :class="['p-2']">
              <span :class="['inline-flex', 'align-items-center']">
                <bc-icon :name="breakpoint.icon" :size="1.5" :class="['mr-2', 'opacity-80']" />
                {{ breakpoint.label }}
              </span>
            </bc-table-layout-cell>
            <bc-table-layout-cell :class="['p-2']">
              <code-chunk>{{ breakpoint.modifier }}</code-chunk>
            </bc-table-layout-cell>
            <bc-table-layout-cell :class="['p-2']">{{ breakpoint.description }}</bc-table-layout-cell>
            <bc-table-layout-cell :class="['p-2']">{{ breakpoint.range }}</bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
        <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']" v-html="config.breakpointsNote" />
      </flat-card>
      <flat-card :title="getLang.responsiveGrid">
        <bc-grid v-for="(row, rowIndex) in config.responsiveColumns" :key="rowIndex">
          <bc-grid-col
            v-for="(col, colIndex) in row.cols"
            :xs="row.xs"
            :sm="row.sm"
            :md="row.md"
            :lg="row.lg"
            :xl="row.xl"
            :xxl="row.xxl"
            :class="['p-1']">
            <bc-container :class="[
              `bg-${row.color}-${row.swatch}`,
              'text-white',
              'p-1',
              'text-sm',
              'select-none',
              'truncate',
              'text-center',
              'border-round-sm',
              'font-bold']">
              <code-chunk
                v-for="label in ['xxl', 'xl', 'lg', 'md', 'sm', 'xs']">
                <span :class="['opacity-50']">{{ label }}:</span> {{ row[label] }}
              </code-chunk>
            </bc-container>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// the dropdown value of a size that isn't set
const NOT_SET = 'not set'

// the screen dropdown's value for "no screen size"
const ALL_SCREENS = 'all screens'

const SCREEN_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl']

const DEFAULT_SIZES = { span: NOT_SET, xxl: NOT_SET, xl: '3', lg: '3', md: '3', sm: '4', xs: '12' }

export default {
  name: 'PageBcGrid',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the rows of the gutter and alignment demo: { id, boxes: [{ id, color, padding, span, xxl, ..., xs, align, hideOn, offset, order }] };
      // offset and order hold a dropdown value per screen size, and one for all screens
      rows: [],
      selectedId: null,
      nextId: 1,
      screen: [ALL_SCREENS],
      // span applies at every width, the screen sizes override it from their breakpoint up (xs: below sm)
      sizes: ['span', 'xxl', 'xl', 'lg', 'md', 'sm', 'xs']
    }
  },
  computed: {
    allBoxes () {
      return this.rows.flatMap(row => row.boxes)
    },
    boxCount () {
      return this.allBoxes.length
    },
    selectedBox () {
      return this.allBoxes.find(box => box.id === this.selectedId) || this.allBoxes[0]
    },
    // the box dropdown: numbered in the order of the markup, as on the boxes
    boxItems () {
      return this.allBoxes.map((box, index) => ({ value: box.id, label: `box ${index + 1}` }))
    },
    selectedBoxLabel () {
      return this.boxItems.find(item => item.value === this.selectedBox.id).label
    },
    selectedBoxValue: {
      get () {
        return [this.selectedBox.id]
      },
      set (value) {
        this.selectedId = value[0]
      }
    },
    currentCols () {
      const value = this.config.cols[0]
      if (value === NOT_SET) {
        return undefined
      }
      return value === 'responsive' ? this.config.responsiveCols : this.valueOf(value)
    },
    // the markup of the gutter and alignment demo, with only the props that differ from the defaults
    gridCode () {
      const gutter = this.config.gutter[0]
      const attrs = [
        this.attribute('cols', this.currentCols),
        `:gutter="${gutter}"`,
        this.config.align[0] !== 'stretch' ? `align="${this.config.align[0]}"` : null,
        this.config.justify[0] !== 'start' ? `justify="${this.config.justify[0]}"` : null,
        this.config.fill[0] === 'true' ? 'fill' : null
      ].filter(Boolean).join(' ')
      return this.rows.map((row, rowIndex) => {
        const margin = rowIndex && gutter !== '0' ? ` :class="['mt-${gutter}']"` : ''
        const cols = row.boxes.map(box => {
          const props = this.boxProps(box)
          const boxAttrs = Object.keys(props).map(name => this.attribute(name, props[name])).filter(Boolean)
          return `  <${['bc-grid-col', ...boxAttrs].join(' ')}>...</bc-grid-col>`
        })
        return [`<bc-grid ${attrs}${margin}>`, ...cols, '</bc-grid>'].join('\n')
      }).join('\n')
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.rows = [this.makeRow(data.config.alignedColumns.map(col => this.makeBox(col)))]
        this.selectedId = this.rows[0].boxes[0].id
      })
    },
    makeBox (col) {
      const index = this.nextId - 1
      const box = {
        id: this.nextId++,
        color: col ? col.color : this.config.boxColors[index % this.config.boxColors.length],
        padding: col ? col.padding : this.config.boxPaddings[index % this.config.boxPaddings.length]
      }
      // a new box copies the selected box's sizes, not its offset, order, align and hide-on
      this.sizes.forEach(size => {
        box[size] = [this.selectedBox ? this.selectedBox[size][0] : DEFAULT_SIZES[size]]
      })
      const perScreen = () => Object.fromEntries([ALL_SCREENS, ...SCREEN_SIZES].map(screen => [screen, [NOT_SET]]))
      return { ...box, align: [NOT_SET], hideOn: [NOT_SET], offset: perScreen(), order: perScreen() }
    },
    makeRow (boxes) {
      return { id: this.nextId++, boxes }
    },
    rowOfSelected () {
      return this.rows.find(row => row.boxes.some(box => box.id === this.selectedBox.id))
    },
    // a dropdown's value as a prop's: undefined when not set, words ('auto', 'first') stay text
    valueOf (value) {
      if (value === NOT_SET) {
        return undefined
      }
      return isNaN(value) ? value : parseInt(value, 10)
    },
    // offset and order: one value for all screens, or an object as soon as a screen size has its own
    // (then the value for all screens is the one of xs and sm: sm goes on until a larger size is set)
    perScreenValue (values) {
      const all = this.valueOf(values[ALL_SCREENS][0])
      const own = {}
      SCREEN_SIZES.forEach(size => {
        const value = this.valueOf(values[size][0])
        const current = value === undefined && ['xs', 'sm'].includes(size) ? all : value
        if (current !== undefined) {
          own[size] = current
        }
      })
      return SCREEN_SIZES.some(size => values[size][0] !== NOT_SET) ? own : all
    },
    // the props of a box's column, only those that are set; the demo and the generated code both use them
    boxProps (box) {
      const props = {}
      this.sizes.forEach(size => {
        props[size] = this.valueOf(box[size][0])
      })
      props.offset = this.perScreenValue(box.offset)
      props.order = this.perScreenValue(box.order)
      props.align = this.valueOf(box.align[0])
      props['hide-on'] = this.valueOf(box.hideOn[0])
      return Object.fromEntries(Object.entries(props).filter(entry => entry[1] !== undefined))
    },
    // a prop in the generated code: align="end", :xl="3", :offset="{ md: 2 }"
    attribute (name, value) {
      if (value === undefined) {
        return null
      }
      if (typeof value === 'string') {
        return `${name}="${value}"`
      }
      if (typeof value === 'number') {
        return `:${name}="${value}"`
      }
      const entries = Object.entries(value).map(([key, item]) => `${key}: ${typeof item === 'string' ? `'${item}'` : item}`)
      return `:${name}="{ ${entries.join(', ')} }"`
    },
    // cols and the boxes' own sizes: a box's own size wins, so choosing cols clears them and 'not set' brings them back
    setCols (value) {
      const wasSet = this.config.cols[0] !== NOT_SET
      const isSet = value[0] !== NOT_SET
      this.config.cols = value
      if (wasSet === isSet) {
        return
      }
      this.allBoxes.forEach(box => {
        this.sizes.forEach(size => {
          box[size] = [isSet ? NOT_SET : DEFAULT_SIZES[size]]
        })
      })
    },
    // e.g. '1 · span 6 · -/-/-/4/6/12': the box's number and its screen sizes as xxl/xl/lg/md/sm/xs, - when not set
    boxLabel (box) {
      const number = this.allBoxes.indexOf(box) + 1
      const sizes = this.sizes.slice(1).map(size => this.valueOf(box[size][0]) || '-')
      const screens = sizes.some(size => size !== '-') ? sizes.join('/') : null
      return [number, this.valueOf(box.span[0]) ? `span ${box.span[0]}` : null, screens].filter(Boolean).join(' · ')
    },
    addRow () {
      const box = this.makeBox()
      this.rows.splice(this.rows.indexOf(this.rowOfSelected()) + 1, 0, this.makeRow([box]))
      this.selectedId = box.id
    },
    // after the selected box, in its row
    addBox () {
      const row = this.rowOfSelected()
      const box = this.makeBox()
      row.boxes.splice(row.boxes.indexOf(this.selectedBox) + 1, 0, box)
      this.selectedId = box.id
    },
    // the selected box; its row goes with it when it was the last one
    // removes the given box (its close button) or the selected one (the toolbar button)
    removeBox (box = this.selectedBox) {
      const row = this.rows.find(item => item.boxes.includes(box))
      const index = row.boxes.indexOf(box)
      const wasSelected = box.id === this.selectedId
      row.boxes.splice(index, 1)
      if (!row.boxes.length) {
        return this.removeRow(row)
      }
      if (wasSelected) {
        this.selectedId = row.boxes[Math.max(0, index - 1)].id
      }
    },
    // the selected box's row
    removeRow (row = this.rowOfSelected()) {
      const index = this.rows.indexOf(row)
      this.rows.splice(index, 1)
      const next = this.rows[Math.max(0, index - 1)]
      this.selectedId = next.boxes[0].id
    }
  }
}
</script>

<style>
.grid-demo-close
{
  background: transparent;
  border-radius: 50%;
}

.grid-demo-close:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.grid-demo-breakpoints .bc-table-layout-row + .bc-table-layout-row
{
  border-top: 1px solid rgba(128, 128, 128, 0.2);
}
</style>
