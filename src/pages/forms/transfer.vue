<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.xAlign" v-model:value="config.max" label="max" :items="mapToDropdownArray(config.maxOptions)" :visible-items="config.maxOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.filterable" label="filterable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.reorderable" label="reorderable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.selectAll" label="select-all" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.vertical" label="vertical" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-transfer
          v-model:value="config['model:value']"
          @update:value="onUpdateValue"
          @move="onMove"
          label="Columns of the report"
          hint="Double click an item, or check several and use the buttons"
          :items="config.columns"
          :labels="config.labels"
          :color="config.color[0]"
          :size="config.size[0]"
          :max="max"
          :filterable="config.filterable"
          :reorderable="config.reorderable"
          :select-all="config.selectAll"
          :vertical="config.vertical"
          :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
          :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
          :class="['mb-4']" />
        <bc-divider :class="['my-1']" />
        <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(config['model:value']) }}</code-chunk>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">The item slot: people with avatars</bc-container>
        <bc-transfer v-model:value="config.team" label="Project team" :labels="{ source: 'Everyone', target: 'Team' }" :items="config.people" color="discovery" height="14rem">
          <template v-slot:item="{ item }">
            <bc-container :class="['flex', 'align-items-center']">
              <bc-avatar size="sm" color="discovery" variant="soft" aria-hidden="true" :class="['page-bc-transfer-avatar', 'mr-2']">{{ item.initials }}</bc-avatar>
              <bc-container :class="['min-w-0']">
                <bc-container :class="['truncate']">{{ item.label }}</bc-container>
                <bc-container :class="['truncate', 'text-xs', 'opacity-70']">{{ item.description }}</bc-container>
              </bc-container>
            </bc-container>
          </template>
        </bc-transfer>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-transfer v-model:value="validation.permissions" name="permissions" label="Permissions" height="11rem" :items="['Read', 'Write', 'Delete', 'Invite people', 'Billing']" :rules="permissionsRules" />
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcTransfer',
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
        permissions: []
      },
      permissionsRules: [
        { required: true, message: 'Choose the permissions' },
        { minItems: 2, message: 'Choose at least two permissions' }
      ]
    }
  },
  computed: {
    max () {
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
        permissions: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-transfer', $event)
    },
    onMove ($event) {
      this.log('@move', 'bc-transfer', $event)
    }
  }
}
</script>
<style>
.page-bc-transfer-avatar
{
  flex-shrink: 0;
}
</style>
