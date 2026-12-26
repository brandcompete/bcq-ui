<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="config.variants.length" :items="mapToDropdownArray(config.variants)" />
            </bc-grid-col>
            <bc-grid-col v-for="checkbox in config.propControls.checkboxes" :key="checkbox.label" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[checkbox['model:checked']]" :label="checkbox.label" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-schema-form
            v-model:values="values"
            :schema="config.schema"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :submit-button="config.submitButton"
            :reset-button="config.resetButton"
            :disabled="config.disabled"
            :collapsible="config.collapsible"
            :labels="{ submit: 'Register' }"
            autocomplete="off"
            @submit="onSubmit"
            @invalid="onInvalid"
            @reset="onReset" />
          <p :class="['text-sm', 'opacity-70', 'mt-3', 'mb-0']">{{ lastEvent || 'Fill in the form and press Register; choose "A company" to see the VAT number' }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <syntax-highlight :data="values" language="json" title="v-model:values" :margin="[]" />
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcSchemaForm',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      values: {},
      lastEvent: ''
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
    },
    onSubmit (values) {
      this.lastEvent = `submit: ${Object.keys(values).length} values`
      this.log('@submit', 'bc-schema-form', values)
    },
    onInvalid (errors) {
      this.lastEvent = `invalid: ${errors.map(error => error.label || error.name).join(', ')}`
      this.log('@invalid', 'bc-schema-form', errors)
    },
    onReset () {
      this.lastEvent = 'reset'
      this.log('@reset', 'bc-schema-form')
    }
  }
}
</script>
