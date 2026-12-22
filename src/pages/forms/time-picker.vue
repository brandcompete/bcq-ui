<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :visible-items="mapToDropdownArray(getLocales).length" :items="mapToDropdownArray(getLocales)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.hour12" label="hour12" :items="mapToDropdownArray(config.hour12Options)" :visible-items="config.hour12Options.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.minuteStep" label="minute-step" :items="mapToDropdownArray(config.minuteStepOptions)" :visible-items="config.minuteStepOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.clockView" label="view: clock" />
            </bc-grid-col>
            <bc-grid-col v-for="(checked, prop) in config.booleanProps" :key="prop" :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" />
            </bc-grid-col>
            <!-- not time picker props: switch the min/max and footer slot examples on and off -->
            <bc-grid-col v-for="(checked, option) in config.demoOptions" :key="option" :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2', 'text-center']">
          <bc-time-picker
            v-model:value="value"
            v-model:visible="visible"
            v-bind="config.booleanProps"
            :block="false"
            :label="config.labels.label"
            :hint="config.labels.hint"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :locale="config.locale[0]"
            :view="config.clockView ? 'clock' : 'columns'"
            :hour12="hour12"
            :minute-step="parseInt(config.minuteStep[0], 10)"
            :min="config.demoOptions['office-hours'] ? config.officeHours.min : undefined"
            :max="config.demoOptions['office-hours'] ? config.officeHours.max : undefined"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
            :class="['text-left']"
            width="33%"
            @update:value="onUpdateValue"
            @update:visible="onUpdateVisible"
            @change="onChange">
            <template v-if="config.demoOptions['footer-slot']" v-slot:footer="{ select, clear }">
              <bc-container :class="['text-center']">
                <bc-btn size="sm" roundness="sm" variant="soft" elevation="none" :color="config.color[0]" :class="['m-1']" @click="select(now(config.booleanProps.seconds, parseInt(config.minuteStep[0], 10)))">{{ config.labels.now }}</bc-btn>
                <bc-btn size="sm" roundness="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">{{ config.labels.clear }}</bc-btn>
              </bc-container>
            </template>
          </bc-time-picker>
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:value: {{ JSON.stringify(value) }}</code-chunk>
          <code-chunk>v-model:visible: {{ visible }}</code-chunk>
          <code-chunk>last @change: {{ JSON.stringify(lastChange) }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <bc-grid>
          <!-- meeting: the columns view, quarter hours within office hours -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-time-picker
              v-model:value="examples.meeting"
              view="columns"
              :minute-step="15"
              min="08:00"
              max="18:00"
              :label="config.examples.meeting.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.meeting.caption" />
          </bc-grid-col>
          <!-- alarm: a 12-hour clock whatever the locale, a Now button in the footer slot -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-time-picker
              v-model:value="examples.alarm"
              :hour12="true"
              clearable
              :label="config.examples.alarm.label"
              :color="config.color[0]"
              :locale="config.locale[0]">
              <template v-slot:footer="{ select }">
                <bc-container :class="['text-center']">
                  <bc-btn size="sm" roundness="sm" variant="soft" elevation="none" :color="config.color[0]" :class="['m-1']" @click="select(now(false, 1))">{{ config.examples.alarm.now }}</bc-btn>
                </bc-container>
              </template>
            </bc-time-picker>
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.alarm.caption" />
          </bc-grid-col>
          <!-- lap time: with seconds -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-time-picker
              v-model:value="examples.lap"
              seconds
              :hour12="false"
              :label="config.examples.lap.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.lap.caption" />
          </bc-grid-col>
          <!-- shift: a range, from and to -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-time-picker
              v-model:value="examples.shift"
              range
              view="columns"
              clearable
              :minute-step="30"
              :label="config.examples.shift.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.shift.caption" />
            <bc-container :class="['text-center']">
              <code-chunk>v-model:value: {{ JSON.stringify(examples.shift) }}</code-chunk>
            </bc-container>
          </bc-grid-col>
          <!-- appointment: the lunch break and 08:00 disabled -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-time-picker
              v-model:value="examples.appointment"
              view="columns"
              :minute-step="15"
              min="08:00"
              max="18:00"
              :disabled-times="lunchBreak"
              :label="config.examples.appointment.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.appointment.caption" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-time-picker v-model:value="validation.meeting" name="meeting" label="Meeting" clearable :rules="meetingRules" />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcTimePicker',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the validation demo's values
      validation: {
        meeting: null
      },
      meetingRules: [
        'required',
        value => (value >= '09:00' && value <= '17:00') || 'Pick a time between 09:00 and 17:00'
      ],
      // methods are set up before data, so now() is available here
      value: this.now(false, 1),
      visible: false,
      lastChange: null,
      // the demos start at the current time (the meeting rounded to its quarter hour, within its office hours)
      examples: {
        meeting: this.clampTime(this.now(false, 15), '08:00', '18:00'),
        alarm: this.now(false, 1),
        lap: this.now(true, 1),
        shift: ['09:00', '17:30'],
        appointment: '11:30'
      },
      // the appointment demo's disabled-times: the lunch break (both ends included) and 08:00
      lunchBreak: [
        ['12:00', '13:00'],
        '08:00'
      ]
    }
  },
  computed: {
    // the dropdown's 'locale default' is hour12: null
    hour12 () {
      const options = this.config.hour12Options
      const selection = this.config.hour12[0]
      return selection === options[0] ? null : selection === options[1]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        meeting: null
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // the current time, rounded down to a minute step
    now (withSeconds, step) {
      const date = new Date()
      const pad = value => String(value).padStart(2, '0')
      const minutes = Math.floor(date.getMinutes() / step) * step
      return `${pad(date.getHours())}:${pad(minutes)}${withSeconds ? `:${pad(date.getSeconds())}` : ''}`
    },
    // 'HH:mm' strings compare like times
    clampTime (time, min, max) {
      if (time < min) {
        return min
      }
      return time > max ? max : time
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-time-picker', $event)
    },
    onUpdateVisible ($event) {
      this.log('@update:visible', 'bc-time-picker', $event)
    },
    onChange ($event) {
      this.lastChange = $event
      this.log('@change', 'bc-time-picker', $event)
    }
  }
}
</script>
