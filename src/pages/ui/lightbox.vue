<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.animation" v-model:value="config.transition" label="transition" :items="mapToDropdownArray(config.transitions)" :visible-items="config.transitions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config['max-zoom']" :label="makeSliderLabel('max-zoom', 'max-zoom')" :min="2" :max="8" :step="1" />
            </bc-grid-col>
            <bc-grid-col v-for="name in config.switches" :key="name" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="options[name]" :label="name" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-lightbox
            v-model:slide="slide"
            v-model:visible="visible"
            :items="config.items"
            label="Guitars"
            :arrows="options.arrows"
            :downloadable="options.downloadable"
            :loop="options.loop"
            :loupe="options.loupe"
            :max-zoom="config['max-zoom']"
            :persistent="options.persistent"
            :show-counter="options['show-counter']"
            :thumbnails="options.thumbnails"
            :transition="config.transition[0]"
            :zoomable="options.zoomable">
            <template v-slot:activator="{ open }">
              <!-- 12 photos in 6, 4, 3 or 2 columns: every row is full -->
              <bc-grid :gutter="1">
                <bc-grid-col v-for="(item, index) in config.items" :key="item.src" :xl="2" :lg="2" :md="3" :sm="4" :xs="6">
                  <button type="button" aria-haspopup="dialog" :aria-label="item.caption" :class="['lightbox-demo-thumbnail', 'block', 'w-full', 'p-0', 'border-round-md', 'overflow-hidden', 'cursor-pointer']" @click="open(index)">
                    <img :src="item.src" alt="" loading="lazy" :class="['block', 'w-full', 'h-full']" />
                  </button>
                </bc-grid-col>
              </bc-grid>
            </template>
          </bc-lightbox>
          <p :class="['text-center', 'mt-3', 'mb-0']"><code-chunk>v-model:slide: {{ slide }}, v-model:visible: {{ visible }}</code-chunk></p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.slotTitle">
        <bc-container :class="['p-3', 'text-center']">
          <bc-lightbox :items="config.mixed" :label="config.slotTitle">
            <template v-slot:activator="{ open }">
              <bc-btn :icon-left="$icons.play" aria-haspopup="dialog" @click="open(0)">{{ config.slotButton }}</bc-btn>
            </template>
            <template v-slot:item="{ item, active }">
              <!-- v-if: leaving the slide stops the video -->
              <video v-if="item.video && active" :src="item.video" controls playsinline :class="['lightbox-demo-media']" />
              <img v-else-if="item.src" :src="item.src" :alt="item.alt" draggable="false" :class="['lightbox-demo-media']" />
            </template>
          </bc-lightbox>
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
  name: 'PageBcLightbox',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      slide: 0,
      visible: false,
      options: {
        arrows: true,
        downloadable: true,
        loop: true,
        loupe: true,
        persistent: false,
        'show-counter': true,
        thumbnails: true,
        zoomable: true
      }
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
.lightbox-demo-thumbnail
{
  aspect-ratio: 4 / 3;
  border: 0;
  background: transparent;
}

.lightbox-demo-thumbnail:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .lightbox-demo-thumbnail:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

.lightbox-demo-thumbnail img
{
  object-fit: cover;
  transition: transform .2s ease;
}

.lightbox-demo-thumbnail:hover img
{
  transform: scale(1.05);
}

.lightbox-demo-media
{
  max-width: 100%;
  max-height: 100%;
}
</style>
