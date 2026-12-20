<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-container :class="['number-ticker-demo-controls', 'px-1', 'pb-2']">
            <bc-dropdown :icon="$icons.particles" v-model:value="config.mode" label="mode" :items="mapToDropdownArray(['count', 'roll'])" :visible-items="2" />
            <bc-dropdown :icon="$icons.speed" v-model:value="config.easing" label="easing" :items="mapToDropdownArray(['ease-out', 'ease-in-out', 'linear'])" :visible-items="3" :disabled="config.mode[0] === 'roll'" />
            <bc-dropdown :icon="$icons.language" v-model:value="config.format" label="format-options" :items="mapToDropdownArray(formatNames)" :visible-items="formatNames.length" />
            <bc-slider v-model:value="config.duration" :label="makeSliderLabel('duration', 'duration')" :min="300" :max="4000" :step="100" />
          </bc-container>
        </toolbar>
        <bc-container :class="['p-4', 'text-center']">
          <bc-number-ticker
            ref="ticker"
            :key="`${config.mode[0]}-${config.format[0]}`"
            :value="currentValue"
            :mode="config.mode[0]"
            :easing="config.easing[0]"
            :duration="config.duration"
            :format-options="currentFormat.options"
            :class="['number-ticker-demo-big', 'font-bold']"
            @finish="finished++" />
          <div :class="['mt-3']">
            <bc-btn variant="soft" :class="['m-1']" @click="multiplier = 0.5 + Math.random()">{{ getLang.numberTickerNewValue }}</bc-btn>
            <bc-btn variant="soft" :class="['m-1']" @click="$refs.ticker.start()">start()</bc-btn>
          </div>
          <p :class="['text-sm', 'opacity-70', 'mt-2']">finish events: {{ finished }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.numberTickerStats }}</bc-heading>
        <dl :class="['number-ticker-demo-stats', 'p-3', 'm-0']">
          <div v-for="stat in config.stats" :key="stat.label" :class="['number-ticker-demo-stat', 'p-3', 'border-round-md']">
            <dt :class="['text-xs', 'uppercase', 'opacity-70', 'mb-1']">{{ stat.label }}</dt>
            <dd :class="['m-0', 'text-xl', 'font-bold']">
              <bc-number-ticker :value="stat.value" :mode="stat.mode" :locale="stat.locale" :format-options="stat.options" :prefix="stat.prefix" :suffix="stat.suffix" :delay="stat.delay" />
            </dd>
            <dd :class="['m-0', 'text-xs', 'opacity-70', 'mt-1']">{{ stat.note }}</dd>
          </div>
        </dl>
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
  name: 'PageBcNumberTicker',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // "new value" scales the format's value
      multiplier: 1,
      finished: 0
    }
  },
  computed: {
    formatNames () {
      return Object.keys(this.config.formats)
    },
    currentFormat () {
      return this.config.formats[this.config.format[0]]
    },
    // the format's value, scaled by "new value" and rounded to the format's decimals
    currentValue () {
      const factor = Math.pow(10, this.currentFormat.decimals || 0)
      return Math.round(this.currentFormat.value * this.multiplier * factor) / factor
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
.number-ticker-demo-controls
{
  display: grid;
  gap: 8px 16px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: end;
}

@media (max-width: 992px)
{
  .number-ticker-demo-controls
  {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px)
{
  .number-ticker-demo-controls
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

.number-ticker-demo-big
{
  font-size: clamp(2.5rem, 8vw, 4.5rem);
}

.number-ticker-demo-stats
{
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}

.number-ticker-demo-stat
{
  background: rgba(127, 127, 127, 0.08);
}

/* the last tile (the Arabic one) takes a row of its own */
.number-ticker-demo-stat:last-child
{
  grid-column: 1 / -1;
}
</style>
