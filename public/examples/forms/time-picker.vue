<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="alarm" label="Alarm" hint="Type a time or pick one on the clock" clearable @change="lastChange = $event" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ alarm || '-' }}, last change: {{ lastChange || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="meeting" label="Meeting" hint="Office hours, every 15 minutes" view="columns" min="08:00" max="18:00" :minute-step="15" color="success" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ meeting || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="start" label="Start (12-hour clock)" :hour12="true" color="discovery" variant="soft">
          <template v-slot:footer="{ select, clear }">
            <bc-container :class="['text-center']">
              <bc-btn size="sm" variant="soft" color="discovery" elevation="none" :class="['m-1']" @click="select(now())">Now</bc-btn>
              <bc-btn size="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">Clear</bc-btn>
            </bc-container>
          </template>
        </bc-time-picker>
        <p :class="['mt-2', 'opacity-70']">Value: {{ start || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="lap" label="Lap time" seconds :second-step="5" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ lap || '-' }}</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      alarm: '07:30',
      lastChange: null,
      meeting: '10:15',
      start: null,
      lap: '00:01:45'
    }
  },
  methods: {
    // values are 24-hour 'HH:mm' strings
    now () {
      const date = new Date()
      return [date.getHours(), date.getMinutes()].map(part => String(part).padStart(2, '0')).join(':')
    }
  }
}
</script>
