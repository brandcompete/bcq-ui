<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="getUiColorVariants.length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :visible-items="config.roundnesses.length" :items="mapToDropdownArray(config.roundnesses)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.appearance" v-model:value="config.appearance" label="appearance" :visible-items="config.appearances.length" :items="mapToDropdownArray(config.appearances)" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.skipBack" :label="makeSliderLabel('skip-back', 'skipBack')" :min="0" :max="60" :step="5" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.skipForward" :label="makeSliderLabel('skip-forward', 'skipForward')" :min="0" :max="60" :step="5" />
            </bc-grid-col>
            <bc-grid-col v-for="checkbox in config.propControls.checkboxes" :key="checkbox.label" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[checkbox['model:checked']]" :label="checkbox.label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-audio-player
            v-model:current-track="currentTrack"
            v-model:playing="playing"
            :tracks="config.tracks"
            :appearance="config.appearance[0]"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :roundness="config.roundness[0]"
            :skip-back="config.skipBack"
            :skip-forward="config.skipForward"
            :waveform="config.waveform"
            :seeker-thumb="config.seekerThumb"
            :track-art="config.trackArt"
            :playlist="config.playlist"
            :chapter-list="config.chapterList"
            :loop-control="config.loopControl"
            :volume-control="config.volumeControl"
            :remaining-time="config.remainingTime"
            @play="lastEvent = `play: ${$event.track.title}`"
            @pause="lastEvent = `pause: ${$event.track.title}`"
            @ended="lastEvent = `ended: ${$event.track.title}`"
            @error="lastEvent = `error: ${$event.track.title}`" />
          <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']">v-model:current-track: {{ currentTrack }} · v-model:playing: {{ playing }} · {{ lastEvent || 'no events yet' }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <!-- the two cards as high as each other: the columns stretch in the row, the cards fill them -->
    <bc-grid-col :span="12" :class="['mb-4']">
      <bc-grid :gutter="2">
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="Waveform and chapters" :margin="[]" :class="['flex-1']">
            <bc-audio-player :tracks="config.chapterTrack" color="success" waveform :skip-back="15" :skip-forward="15" :class="['m-1']" />
          </flat-card>
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['flex', 'flex-column']">
          <flat-card title="Compact: no art, thumb or repeat" :margin="[]" :class="['flex-1']">
            <bc-audio-player :tracks="config.singleTrack" color="secondary" variant="soft" :track-art="false" :seeker-thumb="false" :loop-control="false" :seeker-height="4" remaining-time :class="['m-1']" />
          </flat-card>
        </bc-grid-col>
      </bc-grid>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card title="appearance winamp: the look of the classic desktop player" :margin="[]">
        <bc-audio-player :tracks="config.tracks" appearance="winamp" roundness="none" :track-art="false" :skip-back="0" :skip-forward="0" playlist-height="9rem" :class="['m-1']" />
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
  name: 'PageBcAudioPlayer',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      currentTrack: 0,
      playing: false,
      lastEvent: ''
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
