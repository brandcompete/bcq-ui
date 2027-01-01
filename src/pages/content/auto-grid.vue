<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :title="getLang.autoGridBuilder">
        <toolbar sheet :margin="['mb-4']" :divider="false">
          <bc-grid :gutter="1">
            <!-- five equal dropdowns: 12 columns don't divide by 5, so the page uses its own component -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-auto-grid min-item-width="150px" :max-columns="5" :gap="2">
                <bc-dropdown :icon="$icons.size" v-model:value="config.minItemWidth" label="min-item-width" :items="mapToDropdownArray(config.minItemWidths)" :visible-items="config.minItemWidths.length" />
                <bc-dropdown :icon="$icons.size" v-model:value="config.gap" label="gap" :items="mapToDropdownArray(config.gaps)" :visible-items="config.gaps.length" />
                <bc-dropdown :icon="$icons.grid" v-model:value="config.maxColumns" label="max-columns" :items="mapToDropdownArray(config.maxColumnsList)" :visible-items="config.maxColumnsList.length" />
                <bc-dropdown :icon="$icons.variant" v-model:value="config.align" label="align" :items="mapToDropdownArray(config.aligns)" :visible-items="config.aligns.length" />
                <bc-dropdown :icon="$icons.expand" v-model:value="config.fit" label="fit" :items="mapToDropdownArray(config.fits)" :visible-items="config.fits.length" />
              </bc-auto-grid>
            </bc-grid-col>
            <!-- the buttons: space above the group, not above each button (they stack on phones) -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['pt-3']">
              <bc-grid :gutter="1">
                <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" :icon-left="$icons.add" @click="addItem">{{ getLang.autoGridAddItem }}</bc-btn>
                </bc-grid-col>
                <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
                  <bc-btn block roundness="sm" size="sm" color="discovery" variant="outline" :icon-left="$icons.delete" :disabled="items.length === 1" @click="removeItem()">{{ getLang.autoGridRemoveItem }}</bc-btn>
                </bc-grid-col>
              </bc-grid>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-auto-grid
          :min-item-width="config.minItemWidth[0]"
          :gap="config.gap[0]"
          :max-columns="config.maxColumns[0] === NOT_SET ? undefined : config.maxColumns[0]"
          :align="config.align[0]"
          :fit="config.fit[0] === 'true'">
          <div v-for="(item, index) in items" :key="item.id" :class="['relative']">
            <div :class="[
              `bg-${item.color}-500`,
              'text-white',
              'p-2',
              'h-full',
              'flex',
              'align-items-center',
              'justify-content-center',
              'text-sm',
              'text-center',
              'border-round-sm',
              'font-bold']" :style="{ minHeight: item.height }">{{ index + 1 }}</div>
            <button
              v-if="items.length > 1"
              type="button"
              :aria-label="getLang.autoGridRemoveItem"
              :title="getLang.autoGridRemoveItem"
              :class="['auto-grid-demo-close', 'absolute', 'top-0', 'right-0', 'm-1', 'p-0', 'border-none', 'text-white', 'cursor-pointer', 'line-height-1']"
              @click="removeItem(item)">
              <bc-icon :name="$icons.clear" />
            </button>
          </div>
        </bc-auto-grid>
        <syntax-highlight :data="autoGridCode" language="xml" :title="getLang.gridGeneratedCode" :margin="[]" size="xs" highlight-plain-text :class="['mt-3']" />
      </flat-card>
      <flat-card :title="getLang.autoGridWhichOne">
        <bc-table-layout y-align="top">
          <bc-table-layout-row :class="['table-layout-thead']">
            <bc-table-layout-cell v-for="column in config.comparisonColumns" :key="column" :class="['p-2', 'font-bold', 'text-sm']">{{ column }}</bc-table-layout-cell>
          </bc-table-layout-row>
          <bc-table-layout-row v-for="row in config.comparison" :key="row[0]" :class="['table-layout-tr']">
            <bc-table-layout-cell v-for="(cell, index) in row" :key="index" :class="['p-2', 'text-sm', index ? null : 'white-space-nowrap']" v-html="cell" />
          </bc-table-layout-row>
        </bc-table-layout>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// the dropdown value of max-columns when it isn't set
const NOT_SET = 'not set'

export default {
  name: 'PageBcAutoGrid',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the builder's items: { id, color, height }; different heights show align, the number stays centered
      items: [],
      nextId: 1,
      NOT_SET
    }
  },
  computed: {
    // the builder's markup, with only the props that differ from the defaults
    autoGridCode () {
      const config = this.config
      const attrs = [
        config.minItemWidth[0] !== '240px' ? `min-item-width="${config.minItemWidth[0]}"` : null,
        config.gap[0] !== '2' ? `:gap="${config.gap[0]}"` : null,
        config.maxColumns[0] !== NOT_SET ? `:max-columns="${config.maxColumns[0]}"` : null,
        config.align[0] !== 'stretch' ? `align="${config.align[0]}"` : null,
        config.fit[0] === 'true' ? 'fit' : null
      ].filter(Boolean).map(attr => ` ${attr}`).join('')
      return [`<bc-auto-grid${attrs}>`, ...this.items.map(() => '  <div>...</div>'), '</bc-auto-grid>'].join('\n')
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.items = this.arrayFrom(data.config.items).map(() => this.makeItem())
      })
    },
    makeItem () {
      const index = this.nextId - 1
      return {
        id: this.nextId++,
        color: this.config.itemColors[index % this.config.itemColors.length],
        height: this.config.itemHeights[index % this.config.itemHeights.length]
      }
    },
    addItem () {
      this.items.push(this.makeItem())
    },
    // removes the given item (its close button) or the last one (the toolbar button)
    removeItem (item = this.items[this.items.length - 1]) {
      this.items.splice(this.items.indexOf(item), 1)
    }
  }
}
</script>
<style>
.auto-grid-demo-close
{
  background: transparent;
  border-radius: 50%;
}

.auto-grid-demo-close:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}
</style>
