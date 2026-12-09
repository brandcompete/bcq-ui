<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6">
        <bc-date-picker v-model:value="date" label="Date" clearable editable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ date || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6">
        <bc-date-picker v-model:value="period" label="Period" :months="2" :disabled-dates="isWeekend" range clearable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ period.length ? period.join(' to ') : '-' }} (weekends are disabled)</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      date: new Date().toISOString().slice(0, 10),
      period: []
    }
  },
  methods: {
    // dates are ISO strings ('YYYY-MM-DD'), parsed here as local dates
    isWeekend (date) {
      const [year, month, day] = date.split('-').map(part => parseInt(part, 10))
      const weekday = new Date(year, month - 1, day).getDay()
      return weekday === 0 || weekday === 6
    }
  }
}
</script>
