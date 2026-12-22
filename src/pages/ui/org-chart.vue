<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.orientation" label="orientation" v-model:value="config.orientation" :items="mapToDropdownArray(config.orientations)" :visible-items="config.orientations.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.variant" label="selection-mode" v-model:value="config.selectionMode" :items="mapToDropdownArray(config.selectionModes)" :visible-items="config.selectionModes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.collapsible" label="collapsible" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.avatars" label="avatars" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pannable" label="pannable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-grid>
              <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-1']">
                <bc-autocomplete
                  v-model:value="search"
                  placeholder="Find a person"
                  :icon-left="$icons.search"
                  :items="searchItems"
                  :clearable="true"
                  @select="onFind" />
              </bc-grid-col>
              <bc-grid-col :xl="8" :lg="8" :md="12" :sm="12" :xs="12" :class="['p-1', 'flex', 'flex-wrap', 'gap-2', 'justify-content-end']">
                <bc-btn variant="outline" :icon-left="$icons.expand" @click="$refs.chart.expandAll()">Expand all</bc-btn>
                <bc-btn variant="outline" :icon-left="$icons.collapse" @click="$refs.chart.collapseAll()">Collapse all</bc-btn>
                <bc-btn variant="outline" :icon-left="$icons.zoomOut" aria-label="Zoom out" title="Zoom out" @click="$refs.chart.zoomOut()" />
                <bc-btn variant="outline" @click="$refs.chart.resetZoom()">{{ Math.round(zoom * 100) }}%</bc-btn>
                <bc-btn variant="outline" :icon-left="$icons.zoomIn" aria-label="Zoom in" title="Zoom in" @click="$refs.chart.zoomIn()" />
                <bc-btn variant="outline" :icon-left="$icons.fit" @click="$refs.chart.fit()">Fit</bc-btn>
              </bc-grid-col>
            </bc-grid>
            <bc-card elevation="none" :class="['mt-2', 'overflow-hidden']">
              <bc-org-chart
                ref="chart"
                aria-label="Company"
                height="520px"
                v-model:collapsed="collapsed"
                v-model:selected="selected"
                v-model:zoom="zoom"
                :items="config.people"
                :orientation="config.orientation[0]"
                :selection-mode="config.selectionMode[0]"
                :collapsible="config.collapsible"
                :avatars="config.avatars"
                :pannable="config.pannable"
                :size="config.size[0]"
                @node-click="onNodeClick" />
            </bc-card>
            <p :class="['text-xs', 'opacity-70', 'mt-2']">Drag the chart to move it, Ctrl/⌘ + wheel or pinch to zoom. With the keyboard: Tab into the chart, then the arrow keys, Enter to select, + and - to expand and collapse.</p>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2', 'text-center']">
            <code-chunk>v-model:selected: {{ JSON.stringify(selected) }}</code-chunk>
            <bc-divider :class="['my-2']" />
            <code-chunk>v-model:collapsed: {{ JSON.stringify(collapsed) }}</code-chunk>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2']">
            <p :class="['text-sm', 'opacity-70', 'mb-2']">Nested items, a custom <code>node</code> slot, dashed lines and lazy loading: Platform and Marketing load their teams with <code>load-children</code> when opened (here after a second).</p>
            <bc-card elevation="none" :class="['overflow-hidden']">
              <bc-org-chart
                aria-label="Departments"
                line-style="dashed"
                node-min-width="120px"
                :items="config.departments"
                :load-children="loadTeams"
                :orientation="config.orientation[0]"
                :size="config.size[0]">
                <template v-slot:node="{ item, descendants }">
                  <bc-icon :name="item.icon || 'account-multiple'" :class="['text-xl', 'mb-1']" />
                  <span :class="['font-bold']">{{ item.label }}</span>
                  <span :class="['text-xs', 'opacity-70']">{{ item.people ? `${item.people} people` : 'Headquarters' }}{{ descendants ? ` · ${descendants} teams` : '' }}</span>
                </template>
              </bc-org-chart>
            </bc-card>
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
  name: 'PageBcOrgChart',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      search: '',
      collapsed: [],
      selected: [],
      zoom: 1
    }
  },
  computed: {
    // every person, also the members of a shared box (found under their box's key)
    searchItems () {
      return this.config.people.reduce((items, item) => items.concat(item.members
        ? item.members.map(member => ({ key: item.key, label: member.label }))
        : [item]), [])
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.collapsed = data.config.collapsed
        this.selected = data.config.selected
      })
    },
    // fake server: a second later, three teams
    loadTeams (item) {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(['Alpha', 'Beta', 'Gamma'].map((name, index) => ({
            key: `${item.key}-${index}`,
            label: `${item.label} ${name}`,
            icon: 'account-multiple',
            people: 3 + index
          })))
        }, 1000)
      })
    },
    onFind (item) {
      if (this.config.selectionMode[0] !== 'none') {
        this.selected = [item.key]
      }
      this.$refs.chart.reveal(item.key)
    },
    onNodeClick ($event) {
      this.log('@node-click', 'bc-org-chart', $event.item.label)
    }
  }
}
</script>
