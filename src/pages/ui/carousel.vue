<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.animation" v-model:value="config.transition" label="transition" :items="mapToDropdownArray(config.transitions)" :visible-items="config.transitions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.interval" label="interval" :items="mapToDropdownArray(config.intervals)" :visible-items="config.intervals.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.arrows" label="arrows" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.dots" label="dots" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.dotsInside" label="dots-inside" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.loop" label="loop" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.autoplay" label="autoplay" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pauseOnHover" label="pause-on-hover" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.swipe" label="swipe" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-carousel
            v-model:slide="slide"
            height="380px"
            elevation="sm"
            :color="config.color[0]"
            :transition="config.transition[0]"
            :interval="parseInt(config.interval[0], 10)"
            :roundness="config.roundness[0]"
            :arrows="config.arrows"
            :dots="config.dots"
            :dots-inside="config.dotsInside"
            :loop="config.loop"
            :autoplay="config.autoplay"
            :pause-on-hover="config.pauseOnHover"
            :swipe="config.swipe">
            <bc-carousel-slide v-for="item in config.slides" :key="item.src" :label="item.title">
              <img :src="item.src" :alt="item.title" draggable="false" :class="['carousel-demo-image', 'block', 'w-full', 'h-full']" />
              <bc-container :class="['carousel-demo-caption', 'absolute', 'p-4', 'pb-6']">
                <bc-container :class="['text-xl', 'font-semibold']">{{ item.title }}</bc-container>
                <bc-container :class="['text-sm', 'opacity-80']">{{ item.text }}</bc-container>
              </bc-container>
            </bc-carousel-slide>
          </bc-carousel>
          <bc-container :class="['text-sm', 'mt-3', 'opacity-70', 'text-center']">
            <code>v-model:slide</code>: {{ slide }}
          </bc-container>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['p-3']">
          <bc-carousel :slides-per-view="perView" :gap="16" loop :color="config.color[0]" :labels="{ carousel: 'Guitars' }">
            <bc-carousel-slide v-for="item in config.cards" :key="item.src" :label="item.title">
              <bc-card :class="['h-full', 'overflow-hidden']">
                <img :src="item.src" :alt="item.title" draggable="false" :class="['carousel-demo-card-image', 'block', 'w-full']" />
                <bc-card-text :class="['text-center']">
                  <bc-container :class="['font-semibold']">{{ item.title }}</bc-container>
                  <bc-container :class="['text-sm', 'opacity-70', 'mb-2']">{{ item.price }}</bc-container>
                  <bc-btn block roundness="sm" size="sm" variant="soft" :color="config.color[0]" @click="onBuy(item)">Add to cart</bc-btn>
                </bc-card-text>
              </bc-card>
            </bc-carousel-slide>
          </bc-carousel>
          <bc-container :class="['text-sm', 'mt-3', 'opacity-70', 'text-center']">
            <code>slides-per-view</code> {{ perView }} (from the page width), <code>gap</code> 16, <code>loop</code><template v-if="added"> · added: {{ added }}</template>
          </bc-container>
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
  name: 'PageBcCarousel',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      slide: 0,
      perView: 3,
      added: null
    }
  },
  mounted () {
    this.init()
    this.onResize()
    window.addEventListener('resize', this.onResize)
  },
  beforeUnmount () {
    window.removeEventListener('resize', this.onResize)
  },
  methods: {
    onResize () {
      const width = window.innerWidth
      this.perView = width < 576 ? 1 : (width < 992 ? 2 : 3)
    },
    onBuy (item) {
      this.added = item.title
      this.log('@click', 'bc-btn', item.title)
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
.carousel-demo-image
{
  object-fit: cover;
}

.carousel-demo-caption
{
  left: 0;
  right: 0;
  bottom: 0;
  color: #fff;
  background: linear-gradient(transparent, rgba(0, 0, 0, .7));
}

.carousel-demo-card-image
{
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
</style>
