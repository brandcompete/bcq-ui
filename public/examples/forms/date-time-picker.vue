<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="meeting" label="Meeting" hint="Type a date and a time or pick them" clearable @change="lastChange = $event" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ meeting || '-' }}, last change: {{ lastChange || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="appointment" label="Appointment" hint="From now on, every 15 minutes" :min="now()" :minute-step="15" default-time="09:00" color="success" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ appointment || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="departure" label="Departure (12-hour clock)" :hour12="true" view="columns" color="discovery" variant="soft">
          <template v-slot:footer="{ select, clear }">
            <bc-container :class="['text-center']">
              <bc-btn size="sm" variant="soft" color="discovery" elevation="none" :class="['m-1']" @click="select(now())">Now</bc-btn>
              <bc-btn size="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">Clear</bc-btn>
            </bc-container>
          </template>
        </bc-date-time-picker>
        <p :class="['mt-2', 'opacity-70']">Value: {{ departure || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="logEntry" label="Logged at" format="yyyy-MM-dd" seconds />
        <p :class="['mt-2', 'opacity-70']">Value: {{ logEntry || '-' }}</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      meeting: '2026-12-17T14:30',
      lastChange: null,
      appointment: null,
      departure: null,
      logEntry: '2026-12-17T08:05:30'
    }
  },
  methods: {
    // values are local 'YYYY-MM-DDTHH:mm' strings
    now () {
      const date = new Date()
      const pad = value => String(value).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
    }
  }
}
</script>
