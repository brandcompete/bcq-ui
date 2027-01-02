<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-slider v-model:value="config.width" :label="makeSliderLabel('width of the demo (%)', 'width')" :min="25" :max="100" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.toolbarIcon" label="toolbar-icon" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.toolbarTitle" label="toolbar-title" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.subTitle" label="sub-title" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.toolbarActions" label="toolbar-actions" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showLabels" label="show-labels" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.collapse" label="collapse" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.arrowKeys" label="arrow-keys" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.truncate" label="truncate" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- padding, not margins: the toolbar's margin would collapse with the gap below the controls -->
        <bc-container :class="['p-1']">
          <bc-toolbar
            :style="{ width: `${config.width}%` }"
            :size="config.size[0]"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'">
            <bc-toolbar-icon v-if="config.toolbarIcon">
              <bc-icon :name="config.icon" />
            </bc-toolbar-icon>
            <bc-toolbar-title v-if="config.toolbarTitle" :sub-title="config.subTitle ? config.subTitleText : null" :truncate="config.truncate">{{ config.title }}</bc-toolbar-title>
            <bc-toolbar-actions v-if="config.toolbarActions" :items="config.actions" :show-labels="config.showLabels" :collapse="config.collapse" :arrow-keys="config.arrowKeys" aria-label="Document" @click:item="lastAction = $event.label" />
          </bc-toolbar>
          <bc-container :class="['pt-2', 'text-center', 'text-sm']">
            <code-chunk>@click:item: {{ lastAction || '-' }}</code-chunk>
          </bc-container>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card title="Sticky, with a selection: scroll the list and check some files" :margin="[]">
        <bc-container tabindex="0" role="region" aria-label="Files" :class="[`${baseCss}-scroll`]">
          <bc-toolbar v-model:selected="selectedCount" sticky elevate-on-scroll selected-color="primary">
            <bc-toolbar-title :sub-title="`${files.length} files`">Documents</bc-toolbar-title>
            <bc-toolbar-actions :items="config.listActions" aria-label="List" />
            <template #selection>
              <bc-toolbar-actions :items="config.selectionActions" aria-label="Selected files" @click:item="onSelectionAction" />
            </template>
          </bc-toolbar>
          <bc-container v-for="file in files" :key="file.name" :class="['p-2']">
            <bc-checkbox v-model:checked="file.checked" :label="file.name" />
          </bc-container>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card title="Your own controls, with dividers and a spacer" :margin="[]">
        <bc-container :class="['p-1']">
          <bc-toolbar variant="soft" elevation="none">
            <bc-toolbar-actions arrow-keys x-align="left" aria-label="Text" :class="['gap-1']">
              <bc-btn v-for="format in config.formats" :key="format.icon" :icon="format.icon" :aria-label="format.label" :title="format.label" :aria-pressed="format.active ? 'true' : 'false'" size="sm" color="secondary" :variant="format.active ? 'solid' : 'ghost'" elevation="none" :class="[format.active ? null : 'bc-toolbar-btn']" @click="format.active = !format.active" />
              <bc-toolbar-divider />
              <bc-btn icon="link" aria-label="Link" title="Link" size="sm" color="secondary" variant="ghost" elevation="none" :class="['bc-toolbar-btn']" />
              <bc-btn icon="image" aria-label="Image" title="Image" size="sm" color="secondary" variant="ghost" elevation="none" :class="['bc-toolbar-btn']" />
            </bc-toolbar-actions>
            <bc-toolbar-spacer />
            <bc-toolbar-actions>
              <bc-btn size="sm" color="primary" elevation="none">Save</bc-btn>
            </bc-toolbar-actions>
          </bc-toolbar>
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
  name: 'PageBcToolbar',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'page-bc-toolbar',
      config: null,
      files: [],
      lastAction: null
    }
  },
  computed: {
    // the toolbar only sets it to 0, with its clear button
    selectedCount: {
      get () {
        return this.files.filter(file => file.checked).length
      },
      set () {
        this.files.forEach(file => {
          file.checked = false
        })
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
        this.files = data.config.files.map(name => ({ name, checked: false }))
      })
    },
    onSelectionAction (item) {
      if (item.value === 'delete') {
        this.files = this.files.filter(file => !file.checked)
      } else {
        this.selectedCount = 0
      }
    }
  }
}
</script>
<style>
.page-bc-toolbar-scroll
{
  max-height: 280px;
  overflow-y: auto;
}
</style>
