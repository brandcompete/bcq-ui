<template>
  <bc-grid v-if="config">
    <!-- the whole page's progress, fixed at the bottom of the window while this page is open -->
    <bc-scroll-progress v-if="config.pageProgress" position="bottom" :color="config.color[0]" :height="4" label="Page read" />
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-slider v-model:value="config.height" :label="makeSliderLabel('height', 'height')" :min="1" :max="12" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.track" label="track" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.reversed" label="reversed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pageProgress" :label="getLang.scrollProgressPage" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <div :class="['flex', 'align-items-center', 'mb-2']">
            <bc-scroll-progress
              :fixed="false"
              scroll-target="#scroll-progress-demo-box"
              :color="config.color[0]"
              :height="config.height"
              :roundness="config.roundness[0]"
              :track="config.track"
              :reversed="config.reversed"
              label="Article read"
              :class="['flex-grow-1']"
              @progress="percent = $event" />
            <span :class="['scroll-progress-demo-percent', 'text-sm', 'ml-3', 'text-right']">{{ percent }}%</span>
          </div>
          <div id="scroll-progress-demo-box" tabindex="0" aria-label="Article" :class="['scroll-progress-demo-box', 'overflow-auto', 'p-3', 'border-round-md']">
            <bc-heading :margin="['mb-2']">{{ getLang.scrollProgressArticle }}</bc-heading>
            <bc-lorem-ipsum :repeats="8" />
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.scrollProgressContent }}</bc-heading>
        <bc-container :class="['p-3']">
          <!-- content: only the article counts, not the intro and comments around it -->
          <bc-scroll-progress :fixed="false" scroll-target="#scroll-progress-demo-feed" content="#scroll-progress-demo-article" color="success" :height="4" track />
          <div id="scroll-progress-demo-feed" tabindex="0" aria-label="Post with comments" :class="['scroll-progress-demo-box', 'overflow-auto', 'p-3', 'border-round-md', 'mt-2']">
            <p :class="['text-sm', 'opacity-70', 'mb-4']">{{ getLang.scrollProgressIntro }}</p>
            <article id="scroll-progress-demo-article" :class="['scroll-progress-demo-article', 'p-3', 'border-round-md', 'mb-4']">
              <bc-lorem-ipsum :repeats="12" />
            </article>
            <p :class="['text-sm', 'opacity-70']" v-for="index in 6" :key="index">{{ getLang.scrollProgressComment(index) }}</p>
          </div>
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
  name: 'PageBcScrollProgress',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      percent: 0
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
.scroll-progress-demo-box
{
  height: 280px;
  border: 1px solid rgba(127, 127, 127, 0.25);
}

.scroll-progress-demo-percent
{
  min-width: 3.5em;
  font-variant-numeric: tabular-nums;
}

.scroll-progress-demo-article
{
  background: rgba(127, 127, 127, 0.08);
}
</style>
