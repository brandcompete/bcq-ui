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
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :visible-items="mapToDropdownArray(getLocales).length" :items="mapToDropdownArray(getLocales)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.type" label="type" :items="mapToDropdownArray(config.typeOptions)" :visible-items="config.typeOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.paragraph" v-model:value="config.format" label="format" :items="mapToDropdownArray(config.formatOptions)" :visible-items="config.formatOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.months" label="months" :items="mapToDropdownArray(config.monthsOptions)" :visible-items="config.monthsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'align-content-center', 'text-center']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" v-for="(checked, prop) in config.booleanProps" :key="prop" />
              <!-- not date picker props: switch the min/max, disabled-dates, presets and footer slot examples on and off -->
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" v-for="(checked, option) in config.demoOptions" :key="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2', 'text-center']">
          <bc-date-picker
            v-model:value="value"
            v-model:visible="visible"
            v-bind="config.booleanProps"
            :label="config.booleanProps.range ? config.labels.range : config.labels.single"
            :hint="config.labels.hint"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            :locale="config.locale[0]"
            :format="config.format[0] === config.formatOptions[0] ? undefined : config.format[0]"
            :months="parseInt(config.months[0], 10)"
            :type="config.type[0]"
            :presets="config.demoOptions.presets ? demoPresets : []"
            :width="config.booleanProps.range ? '20em' : '14em'"
            :min="config.demoOptions['min-max'] ? limits.min : undefined"
            :max="config.demoOptions['min-max'] ? limits.max : undefined"
            :disabled-dates="config.demoOptions['disabled-weekends'] ? isWeekend : undefined"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
            :class="['text-left']"
            @update:value="onUpdateValue"
            @update:visible="onUpdateVisible"
            @change="onChange">
            <template v-if="config.demoOptions['footer-slot']" v-slot:footer="{ select, clear }">
              <bc-btn size="sm" roundness="sm" variant="soft" elevation="none" :color="config.color[0]" :class="['m-1']" @click="select(config.booleanProps.range ? [isoDate(), isoDate(6)] : isoDate())">{{ config.booleanProps.range ? config.labels.next7Days : config.labels.today }}</bc-btn>
              <bc-btn size="sm" roundness="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">{{ config.labels.clear }}</bc-btn>
            </template>
          </bc-date-picker>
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
          <!-- booking: a range from today on, two months side by side -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-picker
              v-model:value="examples.booking"
              range
              clearable
              :months="2"
              :min-range="3"
              :min="isoDate()"
              :label="config.examples.booking.label"
              :hint="bookingHint"
              :color="config.color[0]"
              :locale="config.locale[0]" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.booking.caption" />
          </bc-grid-col>
          <!-- reporting period: past ranges only, the current month last, presets in the footer slot -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-picker
              v-model:value="examples.report"
              range
              :months="2"
              :months-before="1"
              :max-range="92"
              :max="isoDate()"
              :label="config.examples.report.label"
              :hint="config.examples.report.hint"
              :color="config.color[0]"
              :locale="config.locale[0]"
              :show-outside-days="false">
              <template v-slot:footer="{ select }">
                <bc-container :class="['text-center']">
                  <bc-btn v-for="preset in reportPresets" :key="preset.label" size="sm" roundness="sm" variant="soft" elevation="none" :color="config.color[0]" :class="['m-1']" @click="select(preset.value)">{{ preset.label }}</bc-btn>
                </bc-container>
              </template>
            </bc-date-picker>
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.report.caption" />
          </bc-grid-col>
          <!-- birthday: a fixed format, typed rather than picked, no future dates -->
          <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-date-picker
              v-model:value="examples.birthday"
              format="yyyy-MM-dd"
              :max="isoDate()"
              :label="config.examples.birthday.label"
              :hint="config.examples.birthday.hint"
              :color="config.color[0]"
              :locale="config.locale[0]"
              weekday-format="narrow" />
            <bc-container :class="['mt-2', 'opacity-50', 'text-center']" v-text="config.examples.birthday.caption" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-date-picker v-model:value="validation.checkIn" name="checkIn" label="Check-in" clearable :rules="checkInRules" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-date-picker v-model:value="validation.trip" name="trip" label="Trip" range clearable :rules="tripRules" />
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

const toIso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export default {
  name: 'PageBcDatePicker',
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
        checkIn: null,
        trip: []
      },
      checkInRules: [
        'required',
        value => value >= new Date().toISOString().slice(0, 10) || 'Pick today or a later date'
      ],
      tripRules: [
        { required: true, message: 'Pick the first and the last day' },
        value => (new Date(value[1]) - new Date(value[0])) / 86400000 <= 14 || 'At most 14 nights'
      ],
      // methods are set up before data, so isoDate() is available here: the demos start at today
      value: this.isoDate(),
      visible: false,
      lastChange: null,
      examples: {
        // three days from today (min-range 3, both ends included)
        booking: [this.isoDate(), this.isoDate(2)],
        // the last seven days, today included
        report: [this.isoDate(-6), this.isoDate()],
        birthday: this.isoDate()
      }
    }
  },
  watch: {
    // a range is an array of two dates, a single date a string
    'config.booleanProps.range' () {
      this.resetValue()
    },
    // months and years have values of their own
    'config.type' () {
      this.resetValue()
    }
  },
  computed: {
    limits () {
      return {
        min: this.isoDate(-20),
        max: this.isoDate(40)
      }
    },
    bookingHint () {
      const range = this.examples.booking
      if (range.length < 2) {
        return this.config.examples.booking.hint
      }
      const nights = Math.round((new Date(`${range[1]}T00:00:00`) - new Date(`${range[0]}T00:00:00`)) / 86400000)
      return `${nights} ${nights === 1 ? this.config.examples.booking.night : this.config.examples.booking.nights}`
    },
    // the presets prop of the first demo: values as functions, evaluated when clicked
    demoPresets () {
      const labels = this.config.labels.presets
      const type = this.config.type[0]
      if (type === 'month') {
        return [{
          label: labels.thisMonth,
          value: () => this.isoDate().slice(0, 7)
        }]
      }
      if (type === 'year') {
        return [{
          label: labels.thisYear,
          value: () => this.isoDate().slice(0, 4)
        }]
      }
      if (this.config.booleanProps.range) {
        return [{
          label: labels.last7Days,
          value: () => [this.isoDate(-6), this.isoDate()]
        }, {
          label: labels.thisMonth,
          value: () => {
            const today = new Date()
            return [toIso(new Date(today.getFullYear(), today.getMonth(), 1)), toIso(new Date(today.getFullYear(), today.getMonth() + 1, 0))]
          }
        }]
      }
      return [{
        label: labels.today,
        value: () => this.isoDate()
      }, {
        label: labels.tomorrow,
        value: () => this.isoDate(1)
      }, {
        label: labels.nextWeek,
        value: () => this.isoDate(7)
      }]
    },
    // relative to today, so the presets stay current
    reportPresets () {
      const today = new Date()
      const labels = this.config.examples.report.presets
      return [{
        label: labels.last7Days,
        value: [this.isoDate(-6), this.isoDate()]
      }, {
        label: labels.last30Days,
        value: [this.isoDate(-29), this.isoDate()]
      }, {
        label: labels.lastMonth,
        value: [toIso(new Date(today.getFullYear(), today.getMonth() - 1, 1)), toIso(new Date(today.getFullYear(), today.getMonth(), 0))]
      }]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    // a range is an array of two dates (date type only), a single value a string
    resetValue () {
      this.value = this.config.booleanProps.range && this.config.type[0] === 'date' ? [] : null
    },
    resetValidationDemo () {
      this.validation = {
        checkIn: null,
        trip: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // demo dates relative to today, so the examples stay current
    isoDate (offsetDays = 0) {
      const date = new Date()
      date.setDate(date.getDate() + offsetDays)
      return toIso(date)
    },
    isWeekend (date) {
      const day = new Date(`${date}T00:00:00`).getDay()
      return day === 0 || day === 6
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-date-picker', $event)
    },
    onChange ($event) {
      this.lastChange = $event
      this.log('@change', 'bc-date-picker', $event)
    },
    onUpdateVisible ($event) {
      this.log('@update:visible', 'bc-date-picker', $event)
    }
  }
}
</script>
