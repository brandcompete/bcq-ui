<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.particles" v-model:value="config.mode" label="mode" :items="mapToDropdownArray(['glow', 'confetti'])" :visible-items="2" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.colorSet" label="colors" :items="mapToDropdownArray(colorSetNames)" :visible-items="colorSetNames.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-slider v-model:value="config.rate" :label="makeSliderLabel('rate', 'rate')" :min="0" :max="40" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-slider v-model:value="config.spread" :label="makeSliderLabel('spread', 'spread')" :min="0.2" :max="2" :step="0.1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-slider v-model:value="config.burstSize" :label="makeSliderLabel('burst-size', 'burstSize')" :min="0" :max="40" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.active" label="active" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.bursts" label="bursts" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.rings" label="rings" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <div :class="['particles-demo-stage', 'relative', 'overflow-hidden', 'flex', 'align-items-center', 'justify-content-center', 'border-round-md']">
          <bc-particles
            ref="particles"
            :active="config.active"
            :bursts="config.bursts"
            :burst-size="config.burstSize"
            :colors="colorSets[config.colorSet[0]]"
            :mode="config.mode[0]"
            :rate="config.rate"
            :rings="config.rings"
            :source="() => $refs.source"
            :spread="config.spread" />
          <img ref="source" src="/images/icons/logo.svg" :alt="getConfig.appName" draggable="false" :class="['particles-demo-source', 'relative', 'block']" />
        </div>
        <bc-container :class="['text-center', 'pt-3']">
          <bc-btn :icon-left="$icons.particles" variant="soft" @click="$refs.particles.burst()">burst()</bc-btn>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.particlesOnHover }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="item in hoverItems" :key="item.label" :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <div :class="['particles-demo-hover', 'relative', 'flex', 'align-items-center', 'justify-content-center', 'border-round-md']" @pointerenter="hovered = item.label" @pointerleave="hovered = null">
              <bc-particles :active="hovered === item.label" :colors="item.colors" :spread="0.5" :rate="20" />
              <bc-btn :variant="item.variant" :color="item.color" :class="['relative']">{{ item.label }}</bc-btn>
            </div>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.particlesConfetti }}</bc-heading>
        <div :class="['particles-demo-confetti', 'relative', 'overflow-hidden', 'flex', 'align-items-center', 'justify-content-center', 'border-round-md', 'm-3']">
          <!-- automatic: no steady stream (rate 0), only the bursts every 2.5 to 4 seconds while on screen -->
          <bc-particles mode="confetti" :rate="0" :burst-interval="[2500, 4000]" :burst-size="60" :spread="0.55" :max-particles="240" :colors="confettiColors" :source="() => $refs.celebrate" />
          <!-- the button: $bcq.confetti() over the whole window, from the click -->
          <span ref="celebrate" :class="['relative']">
            <bc-btn color="success" :icon-left="$icons.particles" @click="$bcq.confetti({ source: $event })">$bcq.confetti()</bc-btn>
          </span>
        </div>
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
  name: 'PageBcParticles',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      hovered: null,
      confettiColors: ['#42d392', '#5f8bef', '#ffc145', '#ff4f81', { color: '#ff7a59', weight: 0.5 }],
      colorSets: {
        brand: ['#42d392', '#5f8bef'],
        'theme colors': ['success', 'info', 'discovery'],
        weighted: [{ color: 'caution', weight: 4 }, { color: 'danger', weight: 1 }],
        warm: ['#ff7a59', '#ffc145', '#ff4f81']
      },
      hoverItems: [
        { label: 'Hover me', colors: ['#42d392', '#5f8bef'], color: 'primary', variant: 'solid' },
        { label: 'Success', colors: ['success'], color: 'success', variant: 'soft' },
        { label: 'Warm', colors: ['#ff7a59', '#ffc145'], color: 'caution', variant: 'outline' }
      ]
    }
  },
  computed: {
    colorSetNames () {
      return Object.keys(this.colorSets)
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
.particles-demo-stage
{
  height: 320px;
  background: rgba(127, 127, 127, 0.06);
}

.particles-demo-source
{
  width: 96px;
  height: 96px;
  filter: drop-shadow(0 8px 24px rgba(66, 211, 146, 0.4));
}

.particles-demo-confetti
{
  height: 320px;
  background: rgba(127, 127, 127, 0.06);
}

.particles-demo-hover
{
  height: 160px;
  background: rgba(127, 127, 127, 0.06);
}
</style>
