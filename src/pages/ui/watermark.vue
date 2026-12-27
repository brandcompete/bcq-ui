<template>
  <bc-grid v-if="config">
    <!-- the whole page, while this page is open -->
    <bc-watermark v-if="config.page" page :text="config.text" :color="config.color[0]" :opacity="config.opacity" :rotate="config.rotate" :gap="config.gap" :size="config.size[0]" :staggered="config.staggered" />
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-text-field :icon-left="$icons.bold" v-model:value="config.text" label="text" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.opacity" :label="makeSliderLabel('opacity', 'opacity')" :min="0.02" :max="0.5" :step="0.02" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.rotate" :label="makeSliderLabel('rotate', 'rotate')" :min="-90" :max="90" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.gap" :label="makeSliderLabel('gap', 'gap')" :min="0" :max="200" :step="10" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.staggered" label="staggered" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.page" label="page (cover this whole page)" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-watermark :text="config.text" :color="config.color[0]" :opacity="config.opacity" :rotate="config.rotate" :gap="config.gap" :size="config.size[0]" :staggered="config.staggered">
          <bc-container :class="['p-4']">
            <bc-heading :level="3" :class="['mb-2']">Quarterly report</bc-heading>
            <bc-lorem-ipsum :repeats="4" />
            <bc-btn :class="['mt-3']" @click="onClick">Still clickable</bc-btn>
          </bc-container>
        </bc-watermark>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <bc-grid :gutter="3">
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card :margin="[]" :class="['flex-1']">
            <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">A logo and two lines</bc-container>
            <bc-watermark :image="config.image" :image-width="48" :image-height="44" :text="['ada@example.com', '2026-12-27']" color="success" size="xs" :gap="[40, 30]" :opacity="0.5">
              <img :src="config.photos[0].src" :alt="config.photos[0].alt" loading="lazy" :class="['page-bc-watermark-photo', 'block', 'w-full']" />
            </bc-watermark>
          </flat-card>
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card :margin="[]" :class="['flex-1']">
            <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Over an existing element (target)</bc-container>
            <div id="watermark-target">
              <img :src="config.photos[1].src" :alt="config.photos[1].alt" loading="lazy" :class="['page-bc-watermark-photo', 'block', 'w-full']" />
            </div>
            <bc-watermark target="#watermark-target" text="DRAFT" color="danger" size="4xl" font-weight="bold" :rotate="-30" :gap="[60, 40]" :opacity="0.4" />
          </flat-card>
        </bc-grid-col>
      </bc-grid>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcWatermark',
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
    onClick () {
      this.log('@click', 'bc-btn', 'under the watermark')
    }
  }
}
</script>
<style>
/* the photos have different proportions: the same height next to each other */
.page-bc-watermark-photo
{
  aspect-ratio: 16 / 10;
  object-fit: cover;
}
</style>
