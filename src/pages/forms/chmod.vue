<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.control" label="control" :items="mapToDropdownArray(config.controls)" :visible-items="config.controls.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.special" label="special" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.readonly" label="readonly" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showOctal" label="show-octal" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showSymbolic" label="show-symbolic" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="7" :lg="7" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-chmod
              v-model:value="config['model:value']"
              label="Permissions"
              :control="config.control[0]"
              :size="config.size[0]"
              :file-name="config.fileName"
              :special="config.special"
              :readonly="config.readonly"
              :show-octal="config.showOctal"
              :show-symbolic="config.showSymbolic"
              :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
              :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
              @update:value="onUpdateValue" />
          </bc-grid-col>
          <bc-grid-col :xl="5" :lg="5" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field v-model:value="config.fileName" label="file-name" block />
            <p :class="['mt-3', 'mb-2', 'text-sm']">{{ getLang.chmodPresets }}</p>
            <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
              <bc-btn v-for="preset in config.presets" :key="preset" variant="soft" size="sm" @click="config['model:value'] = preset">{{ preset }}</bc-btn>
            </bc-container>
            <code-chunk :class="['mt-3', 'block']">v-model:value: {{ JSON.stringify(config['model:value']) }}</code-chunk>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.chmodView }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="file in config.files" :key="file.label" :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <bc-chmod v-bind="file" readonly />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-chmod v-model:value="validation.mode" name="mode" label="Permissions" :rules="modeRules" />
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
  name: 'PageBcChmod',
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
        mode: ''
      },
      modeRules: [
        { required: true, message: 'Set the permissions' },
        // the last digit is for others, 2 is its write bit
        value => !(parseInt(value.slice(-1), 8) & 2) || 'Others must not be able to write'
      ]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        mode: ''
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-chmod', $event)
    }
  }
}
</script>
