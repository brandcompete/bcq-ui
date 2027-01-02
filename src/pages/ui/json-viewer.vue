<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-text-field v-model:value="query" label="query" :icon-left="$icons.search" clearable />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.expandDepth" label="expand-depth" :items="mapToDropdownArray(config.expandDepths)" :visible-items="config.expandDepths.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.copyable" label="copyable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showCount" label="show-count" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.sortKeys" label="sort-keys" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wrap" label="wrap" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.lineNumbers" label="line-numbers" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-btn block size="sm" roundness="sm" color="discovery" :icon-left="$icons.expand" @click="$refs.viewer.expandAll()">{{ config.expandAll }}</bc-btn>
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-btn block size="sm" roundness="sm" color="discovery" variant="outline" :icon-left="$icons.collapse" @click="$refs.viewer.collapseAll()">{{ config.collapseAll }}</bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-json-viewer
          ref="viewer"
          :data="config.data"
          :query="query"
          :expand-depth="Number(config.expandDepth[0])"
          :size="config.size[0]"
          :copyable="config.copyable"
          :line-numbers="config.lineNumbers"
          :show-count="config.showCount"
          :sort-keys="config.sortKeys"
          :wrap="config.wrap"
          :class="['p-3']"
          @matches="count => { matches = count }"
          @node-click="node => { path = node.pathText || config.root }" />
        <bc-divider />
        <bc-container :class="['p-3', 'text-center']">
          <code-chunk role="status">{{ config.pathLabel }}: {{ path || config.none }}{{ query.trim() ? ` · ${config.matchesLabel}: ${matches}` : '' }}</code-chunk>
        </bc-container>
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
  name: 'PageBcJsonViewer',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      query: '',
      matches: 0,
      // the row clicked last, as text
      path: ''
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
