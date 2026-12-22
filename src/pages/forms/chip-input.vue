<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.fontSize" label="font-size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.max" label="max" :items="mapToDropdownArray(config.maxOptions)" :visible-items="config.maxOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.wrap" v-model:value="config.separators" label="separators" :items="mapToDropdownArray(Object.keys(config.separatorOptions))" :visible-items="Object.keys(config.separatorOptions).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col v-for="(checked, prop) in config.booleanProps" :key="prop" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" />
            </bc-grid-col>
            <!-- not chip input props: these switch the label, hint and validate examples on and off -->
            <bc-grid-col v-for="(checked, option) in config.demoOptions" :key="option" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container>
          <bc-chip-input
            v-model:chips="chips"
            v-bind="config.booleanProps"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :font-size="config.fontSize[0]"
            :max="maxChips"
            :separators="config.separatorOptions[config.separators[0]]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :label="config.demoOptions.label ? 'Frameworks' : undefined"
            :hint="config.demoOptions.hint ? 'Type a name and press Enter, or paste a comma-separated list' : undefined"
            :validate="config.demoOptions['validate (no digits)'] ? validateChip : undefined"
            @add="onAdd"
            @edit="onEdit"
            @remove="onRemove" />
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:chips: {{ JSON.stringify(chips) }} </code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['p-1']">
          <bc-chip-input v-model:chips="validation.tags" name="tags" label="Tags" placeholder="Type a tag and press Enter" :rules="tagsRules" />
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
  name: 'PageBcChipInput',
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
        tags: []
      },
      tagsRules: [
        { required: true, message: 'Add at least one tag' },
        { minItems: 2 },
        { maxItems: 5 }
      ],
      chips: []
    }
  },
  computed: {
    maxChips () {
      const max = parseInt(this.config.max[0], 10)
      return isNaN(max) ? undefined : max
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        tags: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.chips = [...data.config.chips]
      })
    },
    validateChip (value) {
      return !/\d/.test(value) || 'Digits are not allowed'
    },
    onAdd (chip, index) {
      this.log('@add', 'bc-chip-input', 'chip: ', `"${chip}"`, 'index: ', index)
    },
    onEdit (chip, index, previous) {
      this.log('@edit', 'bc-chip-input', 'chip: ', `"${chip}"`, 'index: ', index, 'previous: ', `"${previous}"`)
    },
    onRemove (chip, index) {
      this.log('@remove', 'bc-chip-input', 'chip: ', `"${chip}"`, 'index: ', index)
    }
  }
}
</script>
