<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" label="disabled or inert" v-model:value="config.disabledOptionsDropdownSelection" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.variant" label="selection-mode" v-model:value="config.selectionMode" :items="mapToDropdownArray(config.selectionModes)" :visible-items="config.selectionModes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.checkboxes" label="checkboxes" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showIcons" label="show-icons" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.openOnClick" label="open-on-click" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.activatable" label="activatable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.animated" label="animated" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-grid>
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
                <bc-text-field v-model:value="search" placeholder="Search files" :icon-left="$icons.search" :clearable="true" />
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6" :class="['p-1']">
                <bc-btn :block="true" variant="outline" :icon-left="$icons.expand" @click="$refs.tree.expandAll()">Expand all</bc-btn>
              </bc-grid-col>
              <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="6" :class="['p-1']">
                <bc-btn :block="true" variant="outline" :icon-left="$icons.collapse" @click="$refs.tree.collapseAll()">Collapse all</bc-btn>
              </bc-grid-col>
            </bc-grid>
            <bc-card elevation="none" :class="['mt-2']">
              <bc-card-text x-align="left">
                <bc-treeview
                  ref="tree"
                  aria-label="Files"
                  v-model:opened="opened"
                  v-model:selected="selected"
                  v-model:active="active"
                  @item-click="onItemClick"
                  :items="config.treeview"
                  :search="search"
                  :checkboxes="config.checkboxes"
                  :selection-mode="config.selectionMode[0]"
                  :show-icons="config.showIcons"
                  :animated="config.animated"
                  :open-on-click="config.openOnClick"
                  :activatable="config.activatable"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :size="config.size[0]">
                  <template v-slot:append="{ item }">
                    <span v-if="item.size" :class="['text-xs', 'opacity-50', 'pl-2']" v-text="item.size" />
                  </template>
                </bc-treeview>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2', 'text-center']">
            <code-chunk>v-model:active: {{ JSON.stringify(active === undefined ? null : active) }}</code-chunk>
            <bc-divider :class="['my-2']" />
            <code-chunk>v-model:opened: {{ JSON.stringify(opened) }}</code-chunk>
            <bc-divider :class="['my-2']" />
            <code-chunk>v-model:selected: {{ JSON.stringify(selected) }}</code-chunk>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2']">
            <p :class="['text-sm', 'opacity-70', 'mb-2']">Lazy loading: the folders load their children with <code>load-children</code> when opened (here after a second).</p>
            <bc-card elevation="none">
              <bc-card-text x-align="left">
                <bc-treeview aria-label="Servers" :items="lazyItems" :load-children="loadChildren" :checkboxes="config.checkboxes" :size="config.size[0]" />
              </bc-card-text>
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
  name: 'PageBcTreeview',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      search: '',
      opened: [],
      selected: [],
      active: undefined,
      lazyItems: [
        { value: 'eu', label: 'eu-central', icon: 'server-network', lazy: true },
        { value: 'us', label: 'us-east', icon: 'server-network', lazy: true }
      ]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.opened = data.config.opened
        this.selected = data.config.selected
        this.active = data.config.active
      })
    },
    // fake server: a second later, three machines per region
    loadChildren (item) {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve([1, 2, 3].map(index => ({
            value: `${item.value}-${index}`,
            label: `${item.label}-node-${index}`,
            icon: 'server'
          })))
        }, 1000)
      })
    },
    onItemClick ($event) {
      this.log('@item-click', 'bc-treeview', $event.item.label)
    }
  }
}
</script>
