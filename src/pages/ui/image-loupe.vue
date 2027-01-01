<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown icon="image-outline" v-model:value="config.src" label="src" :items="config.images" :visible-items="config.images.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.lensRoundness" label="lens-roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.zoom" :label="makeSliderLabel('zoom', 'zoom')" :min="1.5" :max="8" :step="0.5" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.size" :label="makeSliderLabel('size', 'size')" :min="100" :max="320" :step="10" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wheel" label="wheel" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-image-loupe
            v-model:zoom="config.zoom"
            :src="config.src[0]"
            :alt="imageLabel"
            :disabled="config.disabled"
            :lens-roundness="config.lensRoundness[0]"
            :size="config.size"
            :wheel="config.wheel"
            roundness="md"
            :class="['m-auto', 'image-loupe-demo']" />
          <p :class="['text-center', 'text-sm', 'opacity-70', 'mt-3', 'mb-0']">{{ config.hint }}</p>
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
  name: 'PageBcImageLoupe',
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
  computed: {
    imageLabel () {
      return this.config.images.find(({ value }) => value === this.config.src[0]).label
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
<style>
.bc-image-loupe.image-loupe-demo
{
  max-width: min(100%, 640px);
}
</style>
