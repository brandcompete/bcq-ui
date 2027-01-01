<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <!-- five dropdowns in one row: 12 columns can't split into five, so an auto-grid -->
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-auto-grid min-item-width="120px" :max-columns="5" :gap="2">
                <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
                <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="getUiColorVariants.length" :items="mapToDropdownArray(getUiColorVariants)" />
                <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :visible-items="config.roundnesses.length" :items="mapToDropdownArray(config.roundnesses)" />
                <bc-dropdown :icon="$icons.size" v-model:value="config.aspectRatio" label="aspect-ratio" :visible-items="config.aspectRatios.length" :items="mapToDropdownArray(config.aspectRatios)" />
                <bc-dropdown :icon="$icons.appearance" v-model:value="config.appearance" label="appearance" :visible-items="config.appearances.length" :items="mapToDropdownArray(config.appearances)" />
              </bc-auto-grid>
            </bc-grid-col>
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-slider v-model:value="config.skip" :label="makeSliderLabel('skip-back, skip-forward', 'skip')" :min="0" :max="30" :step="5" />
            </bc-grid-col>
            <bc-grid-col v-for="checkbox in config.propControls.checkboxes" :key="checkbox.label" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[checkbox['model:checked']]" :label="checkbox.label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-video-player
            v-model:playing="playing"
            :sources="config.sources"
            :poster="config.showPoster ? config.poster : null"
            :title="config.showTitle ? config.title : null"
            :captions="config.showCaptions ? config.captions : []"
            :chapters="config.showChapters ? config.chapters : []"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :roundness="config.roundness[0]"
            :aspect-ratio="config.aspectRatio[0]"
            :skip-back="config.skip"
            :skip-forward="config.skip"
            :seeker-thumb="config.seekerThumb"
            :settings="config.settings"
            :picture-in-picture-control="config.pictureInPictureControl"
            :volume-control="config.volumeControl"
            :appearance="config.appearance[0]"
            @play="lastEvent = 'play'"
            @pause="lastEvent = 'pause'"
            @ended="lastEvent = 'ended'"
            @fullscreen-change="lastEvent = `fullscreen-change: ${$event}`" />
          <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']">v-model:playing: {{ playing }} · {{ lastEvent || 'no events yet' }} · Keys: Space/K, ←/→, ↑/↓, M, F, C</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card title="appearance youtube: the look and feel of YouTube's player">
        <bc-video-player :sources="config.sources" :poster="config.poster" :captions="config.captions" :chapters="config.chapters" title="Big Buck Bunny" appearance="youtube" :class="['m-1']" />
      </flat-card>
    </bc-grid-col>
    <!-- the cards side by side as high as each other: the columns stretch in the row, the cards fill them -->
    <bc-grid-col :span="12" :class="['mb-4']">
      <bc-grid :gutter="2">
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="overlay-mode: gate" :margin="[]" :class="['flex-1']">
            <bc-video-player
              :src="config.sources[0].src"
              :poster="config.poster"
              :chapters="config.chapters"
              overlay="Viewer discretion is advised: the following film contains cartoon mischief and a very determined rabbit."
              overlay-mode="gate"
              color="danger"
              :class="['m-1']"
              @overlay-continue="gatePassed = true" />
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0', 'px-1']">{{ gatePassed ? 'overlay-continue emitted' : 'Press Continue to watch' }}</p>
          </flat-card>
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="Badge overlay, start-at, soft variant" :margin="[]" :class="['flex-1']">
            <bc-video-player
              :src="config.sources[0].src"
              :captions="config.captions"
              :start-at="56"
              :skip-back="5"
              :skip-forward="5"
              overlay="Viewer discretion is advised"
              color="success"
              variant="soft"
              roundness="xl"
              :class="['m-1']" />
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0', 'px-1']">Starts at 0:56; the note shows for 5 seconds once it plays</p>
          </flat-card>
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="Slots: a logo and a button of your own" :margin="[]" :class="['flex-1']">
            <bc-video-player :src="config.sources[0].src" :poster="config.poster" color="discovery" :class="['m-1']">
              <span :class="['video-player-demo-logo', 'absolute', 'text-xs', 'font-bold', 'uppercase']">bcq tv</span>
              <template v-slot:controls>
                <a :href="config.sources[0].src" download :class="['video-player-demo-download', 'flex', 'align-items-center', 'justify-content-center', 'border-round-full']" aria-label="Download" title="Download">
                  <bc-icon name="download" />
                </a>
              </template>
            </bc-video-player>
          </flat-card>
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="A video that can't be played" :margin="[]" :class="['flex-1']">
            <bc-video-player src="/video/missing-video.mp4" :poster="config.poster" :class="['m-1']" @error="errorEmitted = true" />
            <p :class="['text-sm', 'opacity-70', 'mt-2', 'mb-0', 'px-1']">{{ errorEmitted ? 'error emitted' : '' }}</p>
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
  name: 'PageBcVideoPlayer',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      errorEmitted: false,
      gatePassed: false,
      lastEvent: '',
      playing: false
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
.video-player-demo-logo
{
  top: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  padding: 0.125rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 0.25rem;
  color: rgba(255, 255, 255, 0.85);
  letter-spacing: 0.1em;
  pointer-events: none;
}

.video-player-demo-download
{
  width: 2.25rem;
  height: 2.25rem;
  color: inherit;
  font-size: 1.25rem;
}

.video-player-demo-download:hover
{
  background: rgba(127, 127, 127, 0.2);
}
</style>
