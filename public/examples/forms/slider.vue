<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider v-model:value="volume" label="Volume" hint="0 to 100" :min="0" :max="100" />
        <p :class="['mt-2', 'opacity-70']">Volume: {{ volume }}%</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider v-model:value="brightness" label="Brightness" color="caution" variant="soft" :min="0" :max="100" :step="10" />
        <p :class="['mt-2', 'opacity-70']">Brightness: {{ brightness }}% (steps of 10)</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider v-model:value="guests" label="Guests" color="discovery" :min="1" :max="12" :min-max-labels="false" :tooltip="false" />
        <p :class="['mt-2', 'opacity-70']">{{ guests }} {{ guests === 1 ? 'guest' : 'guests' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-slider :value="40" label="Disabled" color="secondary" disabled />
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
      brightness: 70,
      guests: 4
    }
  }
}
</script>
