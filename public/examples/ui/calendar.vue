<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-6', 'mb-6']">
      <bc-container>
        <bc-calendar v-model:value="date" :min="today" show-week-numbers />
        <p :class="['mt-2', 'opacity-70']">Delivery date: {{ date || '-' }}</p>
      </bc-container>
      <bc-container>
        <!-- the day slot marks dates that have events -->
        <bc-calendar v-model:value="meeting" color="success" variant="soft" roundness="md" locale="de-DE">
          <template v-slot:day="{ date, day }">
            <span :class="['relative']">
              {{ day }}
              <span v-if="events.includes(date)" :class="['example-event-dot', 'absolute', 'border-round-full', 'bg-success-solid']" />
            </span>
          </template>
        </bc-calendar>
        <p :class="['mt-2', 'opacity-70']">Meeting: {{ meeting || '-' }}</p>
      </bc-container>
    </bc-container>
    <bc-calendar v-model:value="vacation" range :months="2" :max-range="14" :disabled-dates="isWeekend" color="info" />
    <p :class="['mt-2', 'opacity-70']">Vacation: {{ vacation.length ? vacation.join(' to ') : '-' }} (weekends disabled, at most 14 days)</p>
  </bc-container>
</template>
<script>
const isoDate = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')
}

export default {
  name: 'PageExample',
  data () {
    return {
      today: isoDate(),
      date: isoDate(3),
      meeting: null,
      vacation: [],
      events: [isoDate(1), isoDate(4), isoDate(9)]
    }
  },
  methods: {
    isWeekend (date) {
      const [year, month, day] = date.split('-').map(part => parseInt(part, 10))
      const weekday = new Date(year, month - 1, day).getDay()
      return weekday === 0 || weekday === 6
    }
  }
}
</script>
<style>
.example-event-dot
{
  left: 50%;
  bottom: -0.35em;
  width: 0.3em;
  height: 0.3em;
  transform: translateX(-50%);
}
</style>
