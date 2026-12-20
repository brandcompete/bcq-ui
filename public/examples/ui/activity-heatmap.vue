<template>
  <bc-container :class="['p-4']">
    <bc-activity-heatmap :values="values" :labels="{ cell: '{value} commits on {date}' }" selectable v-model:selected="selected">
      <template v-slot:summary="{ total, days }">
        {{ total }} commits on {{ days }} days
      </template>
    </bc-activity-heatmap>
    <p :class="['text-sm', 'mt-2']">selected: {{ selected || 'none' }}</p>
    <!-- the app's tooltip shows each day's text; without it the days get a title -->
    <bc-tooltip />
  </bc-container>
</template>
<script>
const pad = value => String(value).padStart(2, '0')

export default {
  name: 'PageExample',
  data () {
    // random values for the last year; in an app they come from its data, e.g. { '2026-12-20': 4 }
    const values = {}
    const today = new Date()
    for (let back = 0; back < 365; back++) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back)
      if (Math.random() < 0.6) {
        values[`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`] = Math.ceil(Math.random() * 10)
      }
    }
    return {
      values,
      selected: null
    }
  }
}
</script>
