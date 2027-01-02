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
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.brushSize" :label="makeSliderLabel('brush-size', 'brushSize')" :min="10" :max="100" :step="5" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.threshold" :label="makeSliderLabel('threshold', 'threshold')" :min="10" :max="100" :step="5" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.revealed" label="v-model:revealed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showButton" label="show-button" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-scratch-card
            ref="card"
            v-model:revealed="config.revealed"
            :brush-size="config.brushSize"
            :color="config.color[0]"
            :disabled="config.disabled"
            :roundness="config.roundness[0]"
            :show-button="config.showButton"
            :threshold="config.threshold"
            :class="['scratch-card-demo', 'mx-auto']"
            @start="onStart"
            @progress="percent = $event"
            @reveal="onReveal">
            <div :class="['scratch-card-demo-prize', 'flex', 'flex-column', 'align-items-center', 'justify-content-center']">
              <span :class="['text-5xl', 'font-bold']">{{ prize }}</span>
              <span :class="['mt-2', 'opacity-70']">off your next guitar</span>
            </div>
          </bc-scratch-card>
          <p :class="['text-center', 'mt-3', 'mb-2']"><code-chunk>progress: {{ percent }}, v-model:revealed: {{ config.revealed }}</code-chunk></p>
          <div :class="['text-center']">
            <bc-btn size="sm" :icon-left="$icons.reset" @click="again">{{ getLang.scratchCardAgain }}</bc-btn>
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.scratchCardMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <div :class="['flex', 'gap-2']">
              <bc-scratch-card v-for="(symbol, index) in config.symbols.slice(0, 3)" :key="symbol" color="caution" :brush-size="28" :labels="{ card: `Field ${index + 1}`, cover: '?' }" :class="['flex-1']">
                <div :class="['scratch-card-demo-small', 'flex', 'align-items-center', 'justify-content-center']">
                  <bc-icon :name="config.symbols[fields[index]]" role="img" :aria-label="config.symbols[fields[index]]" :class="['text-5xl']" />
                </div>
              </bc-scratch-card>
            </div>
            <p :class="['text-sm', 'mt-2', 'opacity-70']">several cards, labels.cover</p>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-scratch-card :cover-image="config.coverImage" :brush-size="50">
              <img :src="config.image" :alt="config.imageAlt" :class="['scratch-card-demo-small', 'scratch-card-demo-image', 'block', 'w-full']" />
            </bc-scratch-card>
            <p :class="['text-sm', 'mt-2', 'opacity-70']">cover-image</p>
          </bc-grid-col>
          <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-scratch-card color="success" show-button :labels="{ cover: 'Ihr Code', reveal: 'Aufdecken', revealed: 'Aufgedeckt', card: 'Rubbellos' }">
              <div :class="['scratch-card-demo-small', 'flex', 'align-items-center', 'justify-content-center', 'text-2xl', 'font-bold']">SUMMER-27</div>
            </bc-scratch-card>
            <p :class="['text-sm', 'mt-2', 'opacity-70']">show-button, labels (German)</p>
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

const random = count => Math.floor(Math.random() * count)

export default {
  name: 'PageBcScratchCard',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      fields: [0, 0, 0],
      percent: 0,
      prize: '…'
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.fields = this.fields.map(() => random(data.config.symbols.length))
      })
    },
    // a real prize comes from the server now
    onStart () {
      this.prize = this.config.prizes[random(this.config.prizes.length)]
      this.log('@start', 'bc-scratch-card', {})
    },
    onReveal () {
      this.log('@reveal', 'bc-scratch-card', {})
      this.$bcq.confetti({ source: this.$refs.card.$el })
    },
    again () {
      this.percent = 0
      this.$refs.card.reset()
    }
  }
}
</script>
<style>
.scratch-card-demo
{
  max-width: 24rem;
}

.scratch-card-demo-prize
{
  height: 200px;
}

.scratch-card-demo-small
{
  height: 130px;
}

.scratch-card-demo-image
{
  object-fit: cover;
}
</style>
