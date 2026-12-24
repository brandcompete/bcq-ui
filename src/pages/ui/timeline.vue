<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.lineStyle" v-model:value="config.barStyle" label="bar-style" :visible-items="config.barStyles.length" :items="mapToDropdownArray(config.barStyles)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.position" v-model:value="config.position" label="position" :visible-items="config.positions.length" :items="mapToDropdownArray(config.positions)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.markerRoundness" label="marker-roundness" :visible-items="config.roundnesses.length" :items="mapToDropdownArray(config.roundnesses)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.markerSize" label="marker-size" :visible-items="config.markerSizes.length" :items="mapToDropdownArray(config.markerSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.status" v-model:value="config.marker" label="marker-filled" :visible-items="config.markers.length" :items="mapToDropdownArray(config.markers)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'align-content-end']">
              <bc-checkbox v-model:checked="config.horizontal" label="horizontal" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-timeline marker-clickable @marker-click="onMarkerClick" :items="config.timeline" :color="config.color[0]" :variant="config.variant[0]" :bar-style="config.barStyle[0]" :position="config.position[0]" :marker-roundness="config.markerRoundness[0]" :marker-size="config.markerSize[0]" :marker-filled="config.marker[0] === 'filled'" :horizontal="config.horizontal" />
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
  name: 'PageBcTimeline',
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
    onMarkerClick ($event) {
      this.log('@marker-click', 'bc-timeline', $event)
    }
  }
}
</script>
