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
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'align-content-center', 'text-left']" v-for="(checked, prop) in config.booleanProps" :key="prop">
              <bc-checkbox v-model:checked="config.booleanProps[prop]" :label="prop" :block="false" />
            </bc-grid-col>
            <!-- not stepper props: these change the steps below (hints, icons, an error on the Preferences step) -->
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'align-content-center', 'text-left']" v-for="(checked, option) in config.stepOptions" :key="option">
              <bc-checkbox v-model:checked="config.stepOptions[option]" :label="option" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-stepper
            v-model:step="step"
            v-bind="config.booleanProps"
            :color="config.color[0]"
            :size="config.size[0]"
            :variant="config.variant[0]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'">
            <bc-stepper-step label="Account" :hint="config.stepOptions.hints ? 'Email, password and terms' : undefined" :valid="accepted">
              <bc-lorem-ipsum />
              <bc-checkbox v-model:checked="accepted" label="I accept the terms (required to continue)" />
            </bc-stepper-step>
            <bc-stepper-step label="Profile" :icon="config.stepOptions.icons ? 'account' : undefined" :hint="config.stepOptions.hints ? 'Name and photo' : undefined">
              <bc-lorem-ipsum />
            </bc-stepper-step>
            <bc-stepper-step label="Preferences" :icon="config.stepOptions.icons ? 'tune' : undefined" :hint="config.stepOptions.hints ? 'Language and notifications' : undefined" :error="config.stepOptions.error">
              <bc-lorem-ipsum />
            </bc-stepper-step>
            <bc-stepper-step label="Review" :hint="config.stepOptions.hints ? 'Check and confirm' : undefined">
              <bc-lorem-ipsum />
            </bc-stepper-step>
          </bc-stepper>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcStepper',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      accepted: false,
      step: 0
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
