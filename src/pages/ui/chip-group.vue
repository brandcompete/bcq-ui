<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.selectionMode" v-model:value="config.selectionMode" label="selection-mode" :items="mapToDropdownArray(config.selectionModes)" :visible-items="config.selectionModes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.selectedColor" v-model:value="config.selectedVariant" label="selected-variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.mandatory" label="mandatory" :block="false" :disabled="config.selectionMode[0] === 'none'" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.useMax" label="max: 3" :block="false" :disabled="config.selectionMode[0] !== 'multiple'" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.useMaxVisible" label="max-visible: 6" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.icons" label="item icons" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.dismissible" label="dismissible" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-chip-group
            v-model:selected="selected"
            v-model:items="items"
            :aria-label="config.groupLabel"
            :selection-mode="config.selectionMode[0]"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :selected-variant="config.selectedVariant[0]"
            :mandatory="config.mandatory"
            :max="config.useMax ? 3 : undefined"
            :max-visible="config.useMaxVisible ? 6 : undefined"
            :dismissible="config.dismissible"
            :disabled="config.disabled"
            @dismiss="onDismiss" />
        </bc-container>
        <bc-divider />
        <bc-container :class="['p-3', 'flex', 'align-items-center', 'justify-content-center', 'flex-wrap', 'gap-2']">
          <code-chunk>v-model:selected: {{ JSON.stringify(selected) }}</code-chunk>
          <bc-btn v-if="items.length < config.items.length" size="sm" variant="outline" :icon-left="$icons.reset" @click="resetItems">{{ config.reset }}</bc-btn>
        </bc-container>
        <bc-container v-if="lastDismissed" :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">dismiss: {{ lastDismissed }}</bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['p-3']">
          <bc-chip-group v-model:selected="sizes" :items="config.sizes" :aria-label="config.sizesLabel" selection-mode="single" color="discovery" mandatory />
          <p :class="['text-sm', 'mt-3', 'mb-0']">{{ config.sizesLabel }}: <strong>{{ sizes[0] }}</strong></p>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']" v-html="config.sizesHint" />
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
  name: 'PageBcChipGroup',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      selected: [],
      items: [],
      sizes: [],
      lastDismissed: ''
    }
  },
  watch: {
    // the items with or without their icons
    'config.icons' () {
      this.resetItems()
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.selected = [...data.config.selected]
        this.sizes = [...data.config.size]
        this.resetItems()
      })
    },
    // own copies: v-model:items removes the dismissed ones
    resetItems () {
      this.items = this.config.items.map(item => this.config.icons ? { ...item } : { value: item.value, label: item.label })
    },
    onDismiss ({ item }) {
      this.lastDismissed = item.label
    }
  }
}
</script>
