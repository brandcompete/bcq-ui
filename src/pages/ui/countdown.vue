<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.mode" label="mode" :items="mapToDropdownArray(config.modes)" :visible-items="Math.min(6, config.modes.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="Math.min(6, config.sizes.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(config.colors)" :visible-items="Math.min(6, config.colors.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :items="mapToDropdownArray(config.variants)" :visible-items="Math.min(6, config.variants.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.language" v-model:value="config.locale" label="locale" :items="mapToDropdownArray(config.locales)" :visible-items="Math.min(6, config.locales.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.labelStyle" label="label-style" :items="mapToDropdownArray(config.labelStyles)" :visible-items="Math.min(6, config.labelStyles.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.history" v-model:value="config.maxUnit" label="max-unit" :items="mapToDropdownArray(config.units)" :visible-items="Math.min(6, config.units.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.history" v-model:value="config.minUnit" label="min-unit" :items="mapToDropdownArray(config.units)" :visible-items="Math.min(6, config.units.length)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.animated" label="animated" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.padded" label="padded" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hideEmpty" label="hide-empty" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.paused" label="paused" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4', 'text-center']">
          <p :class="['text-sm', 'opacity-70', 'mb-3']">{{ config.newYear }} {{ newYear.getFullYear() }}</p>
          <bc-countdown
            :value="newYear"
            :mode="config.mode[0]"
            :size="config.size[0]"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :locale="config.locale[0] === 'browser' ? undefined : config.locale[0]"
            :label-style="config.labelStyle[0]"
            :max-unit="config.maxUnit[0]"
            :min-unit="config.minUnit[0]"
            :animated="config.animated"
            :padded="config.padded"
            :hide-empty="config.hideEmpty"
            :paused="config.paused"
            :label="config.newYear"
            @finish="log('@finish', 'bc-countdown')" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <bc-auto-grid :max-columns="2" :gap="3" min-item-width="280px">
        <flat-card :margin="[]" :title="config.ringTitle">
          <bc-container :class="['p-4', 'text-center']">
            <bc-countdown ref="ring" :duration="30" :paused="ringPaused" @finish="log('@finish', 'bc-countdown')" v-slot="{ progress, seconds }">
              <bc-circular-progress :value="progress * 100" diameter="120px" :label="config.ringLabel">
                <span :class="['text-3xl', 'font-semibold']">{{ seconds }}</span>
              </bc-circular-progress>
            </bc-countdown>
            <div :class="['mt-3']">
              <bc-btn size="sm" :class="['mr-2']" @click="ringPaused = !ringPaused">{{ ringPaused ? config.resume : config.pause }}</bc-btn>
              <bc-btn size="sm" variant="outline" @click="$refs.ring.restart()">{{ config.restart }}</bc-btn>
            </div>
          </bc-container>
        </flat-card>
        <flat-card :margin="[]" :title="config.resendTitle">
          <bc-container :class="['p-4', 'text-center']">
            <p :class="['mb-3']">{{ config.resendText }}</p>
            <bc-btn :disabled="waiting" @click="waiting = true">
              <template v-if="waiting">{{ config.resendIn }} <bc-countdown :duration="15" mode="text" @finish="waiting = false" /></template>
              <template v-else>{{ config.resend }}</template>
            </bc-btn>
          </bc-container>
        </flat-card>
      </bc-auto-grid>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcCountdown',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      newYear: new Date(new Date().getFullYear() + 1, 0, 1),
      ringPaused: false,
      waiting: true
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
