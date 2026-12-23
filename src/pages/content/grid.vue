<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :title="getLang.gridGutterAndAlignment">
        <toolbar :margin="['mb-4']" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.gutter" label="gutter" :items="mapToDropdownArray(config.gutters)" :visible-items="config.gutters.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.align" label="align" :items="mapToDropdownArray(config.aligns)" :visible-items="config.aligns.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.justify" label="justify" :items="mapToDropdownArray(config.justifies)" :visible-items="config.justifies.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.fill" label="fill" :items="mapToDropdownArray(config.fills)" :visible-items="config.fills.length" />
            </bc-grid-col>
            <!-- the sizes of the selected box (click a box to select it): span, then the screen sizes that override it -->
            <bc-grid-col v-for="size in sizes" :key="size" :xl="2" :lg="2" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="selectedBox[size]" :label="`selected box: ${size}`" :items="mapToDropdownArray(config.spans)" :visible-items="config.spans.length" />
            </bc-grid-col>
            <!-- the buttons: space above the group, not above each button (they stack on phones) -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['pt-3']">
              <bc-grid :gutter="1">
                <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" :icon-left="$icons.add" @click="addRow">{{ getLang.gridAddRow }}</bc-btn>
                </bc-grid-col>
                <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" :icon-left="$icons.add" @click="addBox">{{ getLang.gridAddBox }}</bc-btn>
                </bc-grid-col>
                <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="boxCount === 1" @click="removeBox()">{{ getLang.gridRemoveBox }}</bc-btn>
                </bc-grid-col>
                <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="rows.length === 1" @click="removeRow()">{{ getLang.gridRemoveRow }}</bc-btn>
                </bc-grid-col>
              </bc-grid>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- one bc-grid per row; rows after the first take back the gutter's negative top margin with mt-<gutter> -->
        <bc-grid
          v-for="(row, rowIndex) in rows"
          :key="row.id"
          :gutter="config.gutter[0]"
          :align="config.align[0]"
          :justify="config.justify[0]"
          :fill="config.fill[0] === 'true'"
          :class="[rowIndex && config.gutter[0] !== '0' ? `mt-${config.gutter[0]}` : null]">
          <bc-grid-col
            v-for="box in row.boxes"
            :key="box.id"
            :span="sizeOf(box.span)"
            :xl="sizeOf(box.xl)"
            :lg="sizeOf(box.lg)"
            :md="sizeOf(box.md)"
            :sm="sizeOf(box.sm)"
            :xs="sizeOf(box.xs)">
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
                v-for="label in ['xl', 'lg', 'md', 'sm', 'xs']">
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
      // the rows of the gutter and alignment demo: { id, boxes: [{ id, color, padding, xl, lg, md, sm, xs }] }
      rows: [],
      selectedId: null,
      nextId: 1,
      // span applies at every width, the screen sizes override it from their breakpoint up (xs: below sm)
      sizes: ['span', 'xl', 'lg', 'md', 'sm', 'xs']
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
    // the markup of the gutter and alignment demo, with only the props that differ from the defaults
    gridCode () {
      const gutter = this.config.gutter[0]
      const attrs = [
        `:gutter="${gutter}"`,
        this.config.align[0] !== 'stretch' ? `align="${this.config.align[0]}"` : null,
        this.config.justify[0] !== 'start' ? `justify="${this.config.justify[0]}"` : null,
        this.config.fill[0] === 'true' ? 'fill' : null
      ].filter(Boolean).join(' ')
      return this.rows.map((row, rowIndex) => {
        const margin = rowIndex && gutter !== '0' ? ` :class="['mt-${gutter}']"` : ''
        const cols = row.boxes.map(box => {
          const props = this.sizes.filter(size => this.sizeOf(box[size])).map(size => ` :${size}="${box[size][0]}"`).join('')
          return `  <bc-grid-col${props}>...</bc-grid-col>`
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
      // a new box copies the selected box's sizes
      const sizes = this.selectedBox || { span: [NOT_SET], xl: ['3'], lg: ['3'], md: ['3'], sm: ['4'], xs: ['12'] }
      this.sizes.forEach(size => {
        box[size] = [sizes[size][0]]
      })
      return box
    },
    makeRow (boxes) {
      return { id: this.nextId++, boxes }
    },
    rowOfSelected () {
      return this.rows.find(row => row.boxes.some(box => box.id === this.selectedBox.id))
    },
    // a dropdown value as a grid-col prop: undefined when not set
    sizeOf (value) {
      return value[0] === NOT_SET ? undefined : parseInt(value[0], 10)
    },
    // e.g. 'span 6 · -/-/4/6/12': the screen sizes as xl/lg/md/sm/xs, - when not set
    boxLabel (box) {
      const screens = this.sizes.slice(1).map(size => this.sizeOf(box[size]) || '-').join('/')
      return this.sizeOf(box.span) ? `span ${box.span[0]} · ${screens}` : screens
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
