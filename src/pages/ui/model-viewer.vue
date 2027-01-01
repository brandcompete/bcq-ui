<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown icon="file-outline" v-model:value="config.src" label="src" :items="config.models" :visible-items="config.models.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown icon="cube-scan" :value="[view || config.freeView]" label="view" :items="mapToDropdownArray(config.views)" :visible-items="config.views.length" @update:value="value => { view = value[0] }" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" :visible-items="getUiColors.length" />
            </bc-grid-col>
            <bc-grid-col v-for="name in config.switches" :key="name" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="options[name]" :label="name" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-model-viewer
            v-model:auto-rotate="options['auto-rotate']"
            v-model:axes="options.axes"
            v-model:grid="options.grid"
            v-model:upright="options.upright"
            v-model:view="view"
            v-model:wireframe="options.wireframe"
            :engine="engine"
            :src="config.src[0]"
            :label="modelLabel"
            :color="config.color[0]"
            :controls="options.controls"
            :downloadable="options.downloadable"
            :openable="options.openable"
            :show-labels="options['show-labels']"
            height="420px"
            @error="onError"
            @load="onLoad" />
          <bc-divider v-if="credit || info" :class="['mt-3', 'mb-3']" />
          <p v-if="credit" :class="['text-center', 'text-sm', 'mt-2', 'mb-0']">
            <a :href="credit.href" target="_blank" rel="noopener">{{ credit.title }}</a> {{ getLang.modelBy }} {{ credit.author }},
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>
          </p>
          <p v-if="info" :class="['text-center', 'mt-2', 'mb-0']"><code-chunk :class="['white-space-break-spaces', 'word-break-all']">{{ JSON.stringify(info) }}</code-chunk></p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.ownTitle">
        <bc-container :class="['p-3']">
          <bc-model-viewer :engine="engine" downloadable grid height="320px" />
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
  name: 'PageBcModelViewer',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      engine: () => import('../../bcq-ui/engines/model-viewer-engine.js'),
      view: '3d',
      info: null,
      options: {
        'auto-rotate': false,
        axes: false,
        controls: true,
        downloadable: true,
        grid: true,
        openable: true,
        'show-labels': true,
        upright: false,
        wireframe: false
      }
    }
  },
  computed: {
    credit () {
      return this.config.credits[this.config.src[0]]
    },
    modelLabel () {
      return this.config.models.find(({ value }) => value === this.config.src[0]).label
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
    },
    onError ($event) {
      this.info = null
      this.log('@error', 'bc-model-viewer', $event)
    },
    onLoad ($event) {
      this.info = $event
      this.log('@load', 'bc-model-viewer', $event)
    }
  }
}
</script>
