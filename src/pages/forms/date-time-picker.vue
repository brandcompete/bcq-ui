<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :visible-items="mapToDropdownArray(getLocales).length" :items="mapToDropdownArray(getLocales)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.hour12" label="hour12" :items="mapToDropdownArray(config.hour12Options)" :visible-items="config.hour12Options.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.minuteStep" label="minute-step" :items="mapToDropdownArray(config.minuteStepOptions)" :visible-items="config.minuteStepOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.view" label="view" :items="mapToDropdownArray(config.viewOptions)" :visible-items="config.viewOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'align-content-center', 'text-center']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" v-for="(checked, prop) in config.booleanProps" :key="prop" />
              <!-- not date time picker props: switch the min/max and footer slot examples on and off -->
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" v-for="(checked, option) in config.demoOptions" :key="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2', 'text-center']">
          <bc-date-time-picker
            v-model:value="value"
            v-model:visible="visible"
            v-bind="config.booleanProps"
            :label="config.labels.label"
            :hint="config.labels.hint"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :locale="config.locale[0]"
            :view="config.view[0]"
            :hour12="hour12"
            :minute-step="parseInt(config.minuteStep[0], 10)"
            :min="config.demoOptions['min-max'] ? limits.min : undefined"
            :max="config.demoOptions['min-max'] ? limits.max : undefined"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
            :class="['text-left']"
            @update:value="onUpdateValue"
            @update:visible="onUpdateVisible"
            @change="onChange">
            <template v-if="config.demoOptions['footer-slot']" v-slot:footer="{ select, clear }">
              <bc-container :class="['text-center']">
                <bc-btn size="sm" roundness="sm" variant="soft" elevation="none" :color="config.color[0]" :class="['m-1']" @click="select(now(0, parseInt(config.minuteStep[0], 10)))">{{ config.labels.now }}</bc-btn>
                <bc-btn size="sm" roundness="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">{{ config.labels.clear }}</bc-btn>
              </bc-container>
            </template>
          </bc-date-time-picker>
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
          <!-- appointment: from now on, quarter hours, a picked day starts at 09:00 -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-time-picker
              v-model:value="examples.appointment"
              clearable
              :min="now(0, 15)"
              :minute-step="15"
              default-time="09:00"
              :label="config.examples.appointment.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.appointment.caption" />
          </bc-grid-col>
          <!-- departure: a 12-hour clock whatever the locale, the columns view, no weekends -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-time-picker
              v-model:value="examples.departure"
              view="columns"
              :hour12="true"
              :disabled-dates="isWeekend"
              :label="config.examples.departure.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.departure.caption" />
          </bc-grid-col>
          <!-- log entry: with seconds, an ISO-like date format -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-time-picker
              v-model:value="examples.logEntry"
              seconds
              format="yyyy-MM-dd"
              :hour12="false"
              :label="config.examples.logEntry.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.logEntry.caption" />
          </bc-grid-col>
          <!-- booking: a range of two date-times, half hours -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-time-picker
              v-model:value="examples.booking"
              range
              clearable
              :minute-step="30"
              default-time="10:00"
              :label="config.examples.booking.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.booking.caption" />
          </bc-grid-col>
          <!-- meeting: office hours only, no lunch break, no weekends -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-time-picker
              v-model:value="examples.meeting"
              clearable
              :minute-step="15"
              :disabled-times="officeHours"
              :disabled-dates="isWeekend"
              default-time="09:00"
              :label="config.examples.meeting.label"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.meeting.caption" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-date-time-picker v-model:value="validation.appointment" name="appointment" label="Appointment" clearable :minute-step="15" :rules="appointmentRules" />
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

const pad = value => String(value).padStart(2, '0')

export default {
  name: 'PageBcDateTimePicker',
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
        appointment: null
      },
      appointmentRules: [
        'required',
        value => {
          // a local 'YYYY-MM-DDTHH:mm' string: new Date() reads it as local time
          const day = new Date(value).getDay()
          const time = value.slice(11, 16)
          return (day > 0 && day < 6 && time >= '09:00' && time <= '17:00') || 'Pick a weekday between 09:00 and 17:00'
        }
      ],
      // methods are set up before data, so now() is available here: the demos start at the current time
      value: this.now(0, 1),
      visible: false,
      lastChange: null,
      examples: {
        appointment: null,
        departure: this.nextWeekday(),
        logEntry: this.now(0, 1, true),
        booking: [`${this.now(1, 1).slice(0, 10)}T10:00`, `${this.now(3, 1).slice(0, 10)}T12:00`],
        meeting: null
      },
      // before 09:00, the lunch break and after 17:00
      officeHours: [
        ['00:00', '08:59'],
        ['12:00', '12:59'],
        ['17:01', '23:59']
      ]
    }
  },
  computed: {
    // the dropdown's 'locale default' is hour12: null
    hour12 () {
      const options = this.config.hour12Options
      const selection = this.config.hour12[0]
      return selection === options[0] ? null : selection === options[1]
    },
    // from three days ago at 08:00 to ten days ahead at 18:00
    limits () {
      return {
        min: `${this.now(-3, 1).slice(0, 10)}T08:00`,
        max: `${this.now(10, 1).slice(0, 10)}T18:00`
      }
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        appointment: null
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // the current time days ahead, the minutes rounded down to a step, as 'YYYY-MM-DDTHH:mm(:ss)'
    now (offsetDays, step, withSeconds = false) {
      const date = new Date()
      date.setDate(date.getDate() + offsetDays)
      const minutes = Math.floor(date.getMinutes() / step) * step
      const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
      return `${day}T${pad(date.getHours())}:${pad(minutes)}${withSeconds ? `:${pad(date.getSeconds())}` : ''}`
    },
    // the next weekday at 07:45
    nextWeekday () {
      const date = new Date()
      do {
        date.setDate(date.getDate() + 1)
      } while (date.getDay() === 0 || date.getDay() === 6)
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T07:45`
    },
    isWeekend (date) {
      const day = new Date(`${date}T00:00:00`).getDay()
      return day === 0 || day === 6
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-date-time-picker', $event)
    },
    onUpdateVisible ($event) {
      this.log('@update:visible', 'bc-date-time-picker', $event)
    },
    onChange ($event) {
      this.lastChange = $event
      this.log('@change', 'bc-date-time-picker', $event)
    }
  }
}
</script>
