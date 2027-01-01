<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :title="getLang.comparisonAtAGlance">
        <bc-data-table :headers="config.features.headers" :items="config.features.items" :sticky-columns="1" :headers-uppercase="false" zebra-rows />
      </flat-card>
      <flat-card :title="getLang.comparisonBundleSize">
        <bc-data-table :headers="config.bundle.headers" :items="config.bundle.items" :headers-uppercase="false" sortable zebra-rows />
      </flat-card>
      <section-md :use-router="false" :slug="config.textSlug" :class="['px-1']" />
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcComparison',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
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
