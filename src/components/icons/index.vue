<template>
  <bc-container :class="[baseCss]" v-if="icons.length">
    <bc-grid>
      <bc-grid-col :span="12" v-if="title">
        <bc-table-layout y-align="middle">
          <bc-table-layout-row>
            <bc-table-layout-cell :class="['w-full', 'p-1']">
              <bc-heading :divider="false">{{ title }}</bc-heading>
            </bc-table-layout-cell>
            <bc-table-layout-cell v-if="providerUrl" x-align="center" :class="['p-1']">
              <bc-icon :name="$icons.link" tag="a" :href="providerUrl" target="_blank" :title="title" :class="['cursor-pointer']" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
      </bc-grid-col>
      <bc-grid-col :span="12" v-if="searchable" :class="['mb-1', 'px-1']">
        <bc-text-field clearable v-model:value="search" :placeholder="getLang.searchIcons(icons.length)" :icon-left="$icons.search" />
      </bc-grid-col>
      <bc-grid-col v-if="rows.length" :span="12">
        <!-- only the visible rows are rendered; every row holds as many icons as the grid shows per line at the current breakpoint -->
        <recycle-scroller page-mode key-field="id" v-slot="{item}" :items="rows" :item-size="rowHeight" :class="[`${baseCss}-scroller`]">
          <bc-grid :class="[`${baseCss}-row`]">
            <bc-grid-col v-for="icon in item.icons" :key="icon" :xl="3" :lg="3" :md="4" :sm="4" :xs="6" :span="span" :class="['text-center', 'p-1']">
              <bc-card @click="copyIconName(icon)" :class="['cursor-pointer']" :title="getLang.copyToClipboard(icon)">
                <bc-card-title font-weight="normal" :class="['code', 'opacity-60']">{{ provider }}</bc-card-title>
                <bc-divider />
                <bc-card-text>
                  <bc-icon :name="icon" :provider="provider" :size="size" />
                </bc-card-text>
                <bc-divider />
                <!-- truncated, so that every row has the same height, as the scroller needs -->
                <bc-card-title font-weight="normal" :class="['code', 'opacity-60', 'truncate']">{{ icon }}</bc-card-title>
              </bc-card>
            </bc-grid-col>
          </bc-grid>
        </recycle-scroller>
      </bc-grid-col>
      <bc-grid-col v-else :span="12">
        <bc-alert :dismissible="false" :icon="$icons.alert" color="caution" variant="soft">
          <p :class="['font-bold']">{{ getLang.noIconsFound }}</p>
          <p :class="['opacity-75']">{{ getLang.tryDifferentSearch }}</p>
        </bc-alert>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'

// icons per row for the bc-grid-col spans above (xs: 6, sm/md: 4, lg/xl: 3), by the min-widths of the grid.css breakpoints
const COLUMNS_PER_BREAKPOINT = [
  [1200, 4],
  [992, 4],
  [768, 3],
  [576, 3],
  [0, 2]
]

export default {
  name: 'Icons',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'icons',
      columns: 4,
      icons: [],
      // estimate until the first rendered row is measured
      rowHeight: 160,
      search: ''
    }
  },
  watch: {
    rows () {
      this.measureRowHeight()
    }
  },
  computed: {
    filteredIcons () {
      const term = this.search ? this.search.toLowerCase() : ''
      return term ? this.icons.filter(icon => icon.toLowerCase().indexOf(term) > -1) : this.icons
    },
    rows () {
      const rows = []
      const columns = this.columns
      this.filteredIcons.forEach((icon, index) => {
        if (index % columns === 0) {
          rows.push({
            id: rows.length,
            icons: []
          })
        }
        rows[rows.length - 1].icons.push(icon)
      })
      return rows
    }
  },
  props: {
    provider: {
      type: String,
      default: 'mdi'
    },
    providerUrl: {
      type: String
    },
    searchable: {
      type: Boolean,
      default: true
    },
    size: {
      type: Number,
      default: 3
    },
    span: {
      type: Number,
      default: 3
    },
    title: {
      type: String
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    window.removeEventListener('resize', this.onResize)
  },
  methods: {
    init () {
      this.updateColumns()
      window.addEventListener('resize', this.onResize)
      this.getIcons()
    },
    getIcons () {
      this.$http({url: `/data/icons/${this.provider}.json`}).then(response => {
        this.icons = response.data
      })
    },
    onResize () {
      this.updateColumns()
      // the cards may change height with the width, even if the column count stays the same
      this.measureRowHeight()
    },
    updateColumns () {
      const width = window.innerWidth
      this.columns = COLUMNS_PER_BREAKPOINT.find(breakpoint => width >= breakpoint[0])[1]
    },
    measureRowHeight (attempts = 10) {
      this.$nextTick(() => {
        window.requestAnimationFrame(() => {
          const row = this.$el && this.$el.querySelector ? this.$el.querySelector(`.${this.baseCss}-row`) : null
          if (row && row.offsetHeight) {
            this.rowHeight = row.offsetHeight
          } else if (attempts > 1 && this.rows.length) {
            // the scroller renders its first rows a frame or two after the data changes
            this.measureRowHeight(attempts - 1)
          }
        })
      })
    },
    copyIconName (icon) {
      this.copyToClipboard(icon).then(() => {
        this.$emitter.emit('bc-snackbar:message', {
          message: this.getLang.copiedToClipboard,
          autoCloseDelay: 5000,
          color: 'success',
          variant: 'solid'
        })
      })
    }
  }
}
</script>
