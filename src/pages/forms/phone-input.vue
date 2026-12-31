<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" :visible-items="getUiColors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.flags" label="flags" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.preferred" label="preferred-countries" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-phone-input
              v-model:value="config['model:value']"
              v-model:country="config['model:country']"
              :numbering="numbering"
              label="Phone"
              :hint="config.hint ? getLang.phoneInputHint : null"
              :flags="config.flags"
              :preferred-countries="config.preferred ? ['DE', 'AT', 'CH'] : []"
              :clearable="config.clearable"
              :color="config.color[0]"
              :size="config.size[0]"
              :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
              :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
              :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
              @change="onChange"
              @update:country="onUpdateCountry"
              @update:value="onUpdateValue" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <p :class="['mb-2', 'text-sm']">{{ getLang.phoneInputSamples }}</p>
            <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
              <bc-btn v-for="sample in config.samples" :key="sample" variant="soft" size="sm" @click="config['model:value'] = sample">{{ sample }}</bc-btn>
            </bc-container>
            <code-chunk :class="['mt-3', 'block']">v-model:value: {{ JSON.stringify(config['model:value']) }}, v-model:country: {{ JSON.stringify(config['model:country']) }}</code-chunk>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.phoneInputMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="field in fields" :key="field.label" :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <bc-phone-input v-model:value="field.value" v-bind="field.props" :numbering="numbering" :label="field.label" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-1']">
          <bc-phone-input v-model:value="validation.phone" :numbering="numbering" country="DE" name="phone" label="Phone" :rules="phoneRules" />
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
import { PHONE_COUNTRIES } from '../../bcq-ui/data/phone-countries.js'
import { loadFlagIcons } from '../../helpers/flag-icons.js'

export default {
  name: 'PageBcPhoneInput',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      numbering: PHONE_COUNTRIES,
      fields: [
        { label: 'Only some countries', value: '', props: { countries: ['DE', 'AT', 'CH', 'LI'], country: 'AT', flags: true } },
        { label: 'One country, no list', value: '', props: { countries: ['FR'], flags: true } },
        { label: 'Country names in Japanese', value: '+81312345678', props: { locale: 'ja-JP' } }
      ],
      // the validation demo's values
      validation: {
        phone: ''
      },
      phoneRules: [
        { required: true, message: 'Enter your phone number' },
        value => /^\+(49|43|41)/.test(value) || 'We only call Germany, Austria and Switzerland'
      ]
    }
  },
  mounted () {
    loadFlagIcons()
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        phone: ''
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onChange ($event) {
      this.log('@change', 'bc-phone-input', $event)
    },
    onUpdateCountry ($event) {
      this.log('@update:country', 'bc-phone-input', $event)
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-phone-input', $event)
    }
  }
}
</script>
