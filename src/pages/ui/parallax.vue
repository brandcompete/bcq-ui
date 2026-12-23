<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.speed" :label="makeSliderLabel('speed', 'speed')" :min="-0.5" :max="1" :step="0.1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.height" label="height" :items="mapToDropdownArray(config.heights)" :visible-items="config.heights.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.yAlign" label="y-align" :items="mapToDropdownArray(config.yAligns)" :visible-items="config.yAligns.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.overlay" label="overlay" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pointer" label="pointer" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-parallax
          :src="config.photo"
          :speed="config.speed"
          :height="config.height[0]"
          :y-align="config.yAlign[0]"
          :overlay="config.overlay ? config.overlayColor : null"
          :pointer="config.pointer"
          :disabled="config.disabled"
          roundness="md">
          <bc-container :class="['p-4', 'text-center', 'text-white']">
            <h2 :class="['text-4xl', 'font-bold', 'm-0']">{{ config.photoTitle }}</h2>
            <p :class="['text-base', 'mt-2', 'mb-0', 'parallax-demo-shadow']">{{ config.photoText }}</p>
          </bc-container>
        </bc-parallax>
        <bc-container :class="['text-sm', 'p-3', 'opacity-70', 'text-center']" v-html="config.photoHint" />
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <!-- drawn layers: the sky stands almost still, every ridge closer moves more; the mouse shifts them too -->
        <bc-parallax :speed="0.9" height="420px" roundness="md" :class="['parallax-demo-landscape']">
          <template #background>
            <div :class="['parallax-demo-sky']" />
          </template>
          <bc-parallax-layer v-for="layer in config.layers" :key="layer.name" :speed="layer.speed">
            <div v-if="layer.sun" :class="['parallax-demo-sun']" :style="{ background: layer.color }" />
            <svg v-else :class="['parallax-demo-ridge']" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
              <path :d="layer.path" :fill="layer.color" />
            </svg>
          </bc-parallax-layer>
          <bc-container :class="['p-4', 'text-center', 'parallax-demo-landscape-title']">
            <h2 :class="['text-4xl', 'font-bold', 'm-0']">{{ config.layersTitle }}</h2>
            <p :class="['text-base', 'mt-2', 'mb-0']">{{ config.layersText }}</p>
          </bc-container>
        </bc-parallax>
        <bc-container :class="['text-sm', 'p-3', 'opacity-70', 'text-center']" v-html="config.layersHint" />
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
  name: 'PageBcParallax',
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
<style>
.parallax-demo-shadow,
.bc-parallax h2
{
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
}

/* the background reaches far past the parallax (to move): the colors sit in its middle third, the part in view */
.parallax-demo-sky
{
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #ffb36b 33%, #ff7e8a 50%, #6c5ce7 67%);
}

.bc-app-theme-dark .parallax-demo-sky
{
  background: linear-gradient(180deg, #1e2a5a 33%, #4b3f8f 50%, #c06c84 67%);
}

.parallax-demo-sun
{
  position: absolute;
  top: 14%;
  right: 22%;
  width: 6em;
  height: 6em;
  border-radius: 50%;
  box-shadow: 0 0 3em rgba(255, 236, 190, 0.6);
}

/* the ridges' paths reach down past the frame, so a layer moving up shows more ridge, never a gap */
.parallax-demo-ridge
{
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.parallax-demo-landscape .parallax-demo-landscape-title
{
  color: #fff;
  margin-bottom: 4em;
}
</style>
