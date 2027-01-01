<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown icon="view-agenda-outline" v-model:value="config.layout" label="layout" :items="mapToDropdownArray(config.layouts)" :visible-items="config.layouts.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-slider v-model:value="config.columns" :label="makeSliderLabel('columns', 'columns')" :min="1" :max="3" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-slider v-model:value="config.labelWidth" :label="makeSliderLabel('label-width', 'labelWidth')" :min="80" :max="240" :step="10" />
            </bc-grid-col>
            <bc-grid-col v-for="name in config.switches" :key="name" :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="options[name]" :label="name" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-description-list
            v-model:items="config.items"
            :columns="config.columns"
            :copyable="options.copyable"
            :dense="options.dense"
            :divider="options.divider"
            :label-width="config.labelWidth"
            :layout="config.layout[0]">
            <template v-slot:value-status="{ value }">
              <bc-chip :dismissible="false" color="success" variant="soft" size="xs">{{ value }}</bc-chip>
            </template>
          </bc-description-list>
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
  name: 'PageBcDescriptionList',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      options: {
        copyable: false,
        dense: false,
        divider: true
      }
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
