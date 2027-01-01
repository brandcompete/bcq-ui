<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(config.colors)" :visible-items="config.colors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.visibleStart" :label="makeSliderLabel('visible-start', 'visibleStart')" :min="0" :max="8" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.visibleEnd" :label="makeSliderLabel('visible-end', 'visibleEnd')" :min="0" :max="8" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.hideAfter" :label="makeSliderLabel('hide-after', 'hideAfter')" :min="0" :max="10000" :step="1000" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.revealed" label="v-model:revealed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.copyable" label="copyable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.monospace" label="monospace" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4', 'text-center']">
          <bc-secret
            v-model:revealed="config.revealed"
            label="IBAN"
            :value="config.value"
            :color="config.color[0]"
            :size="config.size[0]"
            :visible-start="config.visibleStart"
            :visible-end="config.visibleEnd"
            :hide-after="config.hideAfter"
            :copyable="config.copyable"
            :monospace="config.monospace" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.secretMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="example in config.examples" :key="example.caption" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-secret v-bind="example.props" />
            <p :class="['text-sm', 'mt-2', 'opacity-70']">{{ example.caption }}</p>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-secret label="API key" :value="loadKey" masked="key_••••••••" monospace copyable color="info" />
            <p :class="['text-sm', 'mt-2', 'opacity-70']">a function: loaded when revealed or copied</p>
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
  name: 'PageBcSecret',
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
    },
    // stands in for a request to a server
    loadKey () {
      return new Promise(resolve => setTimeout(() => resolve('key_example_3f9a71c2'), 800))
    }
  }
}
</script>
