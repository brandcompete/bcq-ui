<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="price" label="Price (EUR)" hint="Drag both handles" :min="0" :max="500" :step="10" />
        <p :class="['mt-2', 'opacity-70']">From {{ price[0] }} to {{ price[1] }} EUR</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="temperature" label="Temperature (°C)" color="info" variant="soft" :min="-20" :max="40" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ JSON.stringify(temperature) }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider v-model:value="hours" label="Opening hours" color="success" :min="0" :max="24" :min-max-labels="false" :rounded="false" />
        <p :class="['mt-2', 'opacity-70']">Open {{ hours[0] }}:00 - {{ hours[1] }}:00</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-range-slider :value="[20, 60]" label="Disabled" color="secondary" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      price: [50, 250],
      temperature: [18, 24],
      hours: [9, 17]
    }
  }
}
</script>
