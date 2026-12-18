<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="text" :label="`Due date (${format})`" />
    <p v-if="due" :class="['mt-3']">
      Due {{ formatDate(due) }} (week {{ isoWeek(due) }}),
      {{ days >= 0 ? `in ${days} days` : `${-days} days ago` }}, at {{ formatTime('17:00') }}
    </p>
    <p v-else :class="['mt-3', 'opacity-70']">Not a date in {{ format }}</p>
  </bc-container>
</template>
<script>
import { daysBetween, formatDate, formatTime, isoWeek, localeFormat, parseDate, toIso } from '@martin.ivanov.brandcompete/bcq-ui'

const today = toIso(new Date())

export default {
  name: 'PageExample',
  data () {
    return {
      // the browser locale's format, as the date picker uses it
      format: localeFormat(),
      text: formatDate('2026-12-24')
    }
  },
  computed: {
    due () {
      return parseDate(this.text, this.format)
    },
    days () {
      return daysBetween(today, this.due)
    }
  },
  methods: {
    formatDate,
    formatTime,
    isoWeek
  }
}
</script>
