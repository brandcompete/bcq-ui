<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="volume" label="Volume" :value-template="value => `${value}%`" @change="changed = $event" />
        <p :class="['mt-2', 'opacity-70']">Last change: {{ changed }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="gain" label="Gain" hint="Drag up or down, Shift for fine steps" :min="-24" :max="12" :step="0.5" drag-mode="vertical" color="info" show-ticks :ticks="12" :value-template="value => `${value} dB`" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="pan" label="Pan" size="lg" :min="-50" :max="50" :angle-range="180" variant="soft" min-max-labels>
          <template v-slot="{ value }">
            <strong>{{ value === 0 ? 'C' : `${value < 0 ? 'L' : 'R'}${Math.abs(value)}` }}</strong>
          </template>
        </bc-knob>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-2', 'text-center']">
        <!-- appearance cap: physical knobs, cap-color and cap-pointer-color set their colors -->
        <bc-knob v-model:value="tone" label="Tone" appearance="cap" size="sm" :min="0" :max="10" :step="0.5" show-ticks :ticks="10" min-max-labels />
        <bc-knob v-model:value="drive" label="Drive" appearance="cap" size="sm" :min="0" :max="10" :step="0.5" color="danger" show-ticks :ticks="10" min-max-labels cap-color="#8b1a1a" cap-pointer-color="#ffffff" :class="['ml-4']" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      volume: 65,
      changed: 65,
      gain: 0,
      pan: 0,
      tone: 5,
      drive: 7
    }
  }
}
</script>
