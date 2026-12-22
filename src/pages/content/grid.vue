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
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.fill" label="fill" :block="false" />
            </bc-grid-col>
            <!-- the sizes of the selected box (click a box to select it); five dropdowns fill the row as 2/2/2/3/3 -->
            <bc-grid-col v-for="(screen, index) in screens" :key="screen" :xl="index < 3 ? 2 : 3" :lg="index < 3 ? 2 : 3" :md="index < 3 ? 4 : 6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="selectedBox[screen]" :label="`selected box: ${screen}`" :items="mapToDropdownArray(config.spans)" :visible-items="config.spans.length" />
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
                  <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="boxCount === 1" @click="removeBox">{{ getLang.gridRemoveBox }}</bc-btn>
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
          :fill="config.fill"
          :class="[rowIndex && config.gutter[0] !== '0' ? `mt-${config.gutter[0]}` : null]">
          <bc-grid-col
            v-for="box in row.boxes"
            :key="box.id"
            :xl="span(box.xl)"
            :lg="span(box.lg)"
            :md="span(box.md)"
            :sm="span(box.sm)"
            :xs="span(box.xs)">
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
              @click="selectedId = box.id">{{ screens.map(screen => box[screen][0]).join('/') }}</button>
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
      screens: ['xl', 'lg', 'md', 'sm', 'xs']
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
        this.config.fill ? 'fill' : null
      ].filter(Boolean).join(' ')
      return this.rows.map((row, rowIndex) => {
        const margin = rowIndex && gutter !== '0' ? ` :class="['mt-${gutter}']"` : ''
        const cols = row.boxes.map(box => `  <bc-grid-col ${this.screens.map(screen => `:${screen}="${box[screen][0]}"`).join(' ')}>...</bc-grid-col>`)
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
      const sizes = this.selectedBox || { xl: ['3'], lg: ['3'], md: ['3'], sm: ['4'], xs: ['12'] }
      this.screens.forEach(screen => {
        box[screen] = [sizes[screen][0]]
      })
      return box
    },
    makeRow (boxes) {
      return { id: this.nextId++, boxes }
    },
    rowOfSelected () {
      return this.rows.find(row => row.boxes.some(box => box.id === this.selectedBox.id))
    },
    span (value) {
      return parseInt(value[0], 10)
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
    removeBox () {
      const row = this.rowOfSelected()
      const index = row.boxes.indexOf(this.selectedBox)
      row.boxes.splice(index, 1)
      if (!row.boxes.length) {
        return this.removeRow(row)
      }
      this.selectedId = row.boxes[Math.max(0, index - 1)].id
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
