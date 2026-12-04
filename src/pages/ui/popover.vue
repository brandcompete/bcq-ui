<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.placement" v-model:value="config.placement" label="placement" :items="mapToDropdownArray(config.placementOptions)" :visible-items="config.placementOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.events" v-model:value="config.trigger" label="trigger" :items="mapToDropdownArray(config.triggerOptions)" :visible-items="config.triggerOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.elevation" label="elevation" :items="mapToDropdownArray(getShadows)" :visible-items="getShadows.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['p-1', 'align-content-center', 'text-left']" v-for="(checked, prop) in config.booleanProps" :key="prop">
              <bc-checkbox v-model:checked="config.booleanProps[prop]" :label="prop" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['px-2', 'py-4', 'text-center']">
          <bc-popover
            v-model:visible="visible"
            v-bind="config.booleanProps"
            :placement="config.placement[0]"
            :trigger="config.trigger[0]"
            :elevation="config.elevation[0]"
            :roundness="config.roundness[0]"
            width="320px"
            :class="['p-2', 'text-left']"
            @update:visible="onUpdateVisible">
            <template v-slot:activator="{ attrs }">
              <bc-btn v-bind="attrs" roundness="sm">{{ activatorLabel }}</bc-btn>
            </template>
            <template v-slot="{ close }">
              <bc-container :class="['text-lg', 'font-bold', 'mb-1']" v-text="config.title" />
              <bc-container :class="['mb-2']" v-text="config.text" />
              <bc-btn roundness="sm" size="sm" variant="soft" @click="close">{{ config.closeLabel }}</bc-btn>
            </template>
          </bc-popover>
          <bc-container :class="['mt-4']" v-if="config.trigger[0] === 'manual'">
            <bc-btn roundness="sm" size="sm" variant="outline" @pointerdown.stop @click="visible = !visible">{{ config.manualToggleLabel }}</bc-btn>
          </bc-container>
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:visible: {{ visible }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <bc-grid>
          <!-- a form: the default slot's close() closes it after saving -->
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2', 'text-center']">
            <bc-container :class="['mb-2', 'opacity-50']" v-text="config.examples.form.caption" />
            <bc-popover placement="bottom" width="300px" :class="['p-2', 'text-left']">
              <template v-slot:activator="{ attrs }">
                <bc-btn v-bind="attrs" roundness="sm">{{ name }}</bc-btn>
              </template>
              <template v-slot="{ close }">
                <bc-text-field v-model:value="nameDraft" :label="config.examples.form.label" :class="['mb-2']" />
                <bc-btn roundness="sm" size="sm" :class="['mr-1']" @click="saveName(close)">{{ config.examples.form.save }}</bc-btn>
                <bc-btn roundness="sm" size="sm" variant="soft" @click="close">{{ config.examples.form.cancel }}</bc-btn>
              </template>
            </bc-popover>
          </bc-grid-col>
          <!-- hover: stays open while the pointer moves from the avatar to the panel -->
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2', 'text-center']">
            <bc-container :class="['mb-2', 'opacity-50']" v-text="config.examples.hover.caption" />
            <bc-popover trigger="hover" placement="top" :open-delay="200" width="260px" :class="['p-2', 'text-left']">
              <template v-slot:activator>
                <bc-avatar icon="account" size="48px" tabindex="0" :class="['cursor-pointer']" />
              </template>
              <bc-container :class="['font-bold']" v-text="config.examples.hover.name" />
              <bc-container :class="['mb-1', 'opacity-50']" v-text="config.examples.hover.role" />
              <bc-container v-text="config.examples.hover.text" />
            </bc-popover>
          </bc-grid-col>
          <!-- anchor + manual: opened from elsewhere, positioned next to another element -->
          <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-2', 'text-center']">
            <bc-container :class="['mb-2', 'opacity-50']" v-text="config.examples.anchor.caption" />
            <bc-chip id="popover-demo-anchor">{{ config.examples.anchor.chip }}</bc-chip>
            <bc-container :class="['mt-2']">
              <bc-btn roundness="sm" size="sm" variant="outline" @pointerdown.stop @click="anchorVisible = !anchorVisible">{{ config.examples.anchor.toggle }}</bc-btn>
            </bc-container>
            <bc-popover v-model:visible="anchorVisible" anchor="#popover-demo-anchor" trigger="manual" placement="right" :class="['p-2']">
              {{ config.examples.anchor.text }}
            </bc-popover>
          </bc-grid-col>
        </bc-grid>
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
  name: 'PageBcPopover',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      visible: false,
      anchorVisible: false,
      name: 'Becquerel',
      nameDraft: 'Becquerel'
    }
  },
  computed: {
    activatorLabel () {
      return this.config.activatorLabels[this.config.trigger[0]]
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
    onUpdateVisible (visible) {
      this.log('@update:visible', 'bc-popover', 'v-model:visible: ', visible)
    },
    saveName (close) {
      this.name = this.nameDraft || this.name
      close()
    }
  }
}
</script>
