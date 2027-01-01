<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown icon="calendar-week" v-model:value="config.firstDay" label="first-day-of-week" :items="mapToDropdownArray(config.firstDays)" :visible-items="config.firstDays.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col v-for="name in config.switches" :key="name" :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="options[name]" :label="name" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-weekly-hours
            v-model:value="config['model:value']"
            label="Opening hours"
            :copyable="options.copyable"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :first-day-of-week="firstDayOfWeek"
            :hour12="options.hour12"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :overnight="options.overnight"
            :size="config.size[0]"
            @update:value="onUpdateValue" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.viewTitle">
        <bc-container :class="['p-3', 'weekly-hours-demo-view']">
          <bc-weekly-hours :value="config['model:value']" :first-day-of-week="firstDayOfWeek" :hour12="options.hour12" aria-label="Opening hours" readonly grouped show-status />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-weekly-hours v-model:value="validation.hours" name="hours" label="Opening hours" :rules="hoursRules" />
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
  name: 'PageBcWeeklyHours',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      options: {
        copyable: true,
        hour12: false,
        overnight: false
      },
      // the validation demo's values
      validation: {
        hours: {}
      },
      hoursRules: [
        { required: true, message: 'Open on at least one day' },
        // the hours by weekday, null with every day closed
        hours => !hours || !hours.sunday.length || 'Sunday must stay closed'
      ]
    }
  },
  computed: {
    firstDayOfWeek () {
      return { sunday: 0, monday: 1, saturday: 6 }[this.config.firstDay[0]]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        hours: {}
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-weekly-hours', $event)
    }
  }
}
</script>
<style>
.weekly-hours-demo-view
{
  max-width: 420px;
}
</style>
