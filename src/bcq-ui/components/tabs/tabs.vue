<template>
  <bc-container :data-tabs-id="id" v-if="$slots.default()[0]" :inert="inert" :class="componentCssClasses">
    <bc-container :class="tabsButtonsCssClasses" v-if="tabsPanels.length">
      <!-- the WAI-ARIA tabs pattern: one Tab stop (the selected tab), arrow keys move between the tabs and select them -->
      <bc-table-layout role="tablist" equal-cells x-align="center">
        <bc-table-layout-row role="none">
          <bc-table-layout-cell
            v-for="(tabPanel, index) in tabsPanels"
            role="tab"
            :id="tabId(index)"
            :data-tab-index="index"
            :aria-selected="isTabSelected(index) ? 'true' : 'false'"
            :aria-controls="panelId(index)"
            :aria-disabled="tabPanel.disabled ? 'true' : null"
            :tabindex="index === focusableTab ? 0 : -1"
            :class="tabButtonCssClasses(tabPanel, index)"
            :title="tabPanel.label"
            :key="index"
            @click="selectTab(index)"
            @keydown="onTabKeyDown($event, index)">
            <bc-container :class="tabButtonWrapperCssClasses">
              <bc-container :class="tabButtonLabelCssClasses" v-text="tabPanel.label" />
              <bc-container :class="tabButtonIconCssClasses" v-if="tabPanel.icon">
                <bc-icon :name="tabPanel.icon" :provider="iconsProvider" />
              </bc-container>
            </bc-container>
            <bc-container aria-hidden="true" :style="{height: `${selectedTabMarkerHeight}px`}" :class="selectedTabMarkerCssClasses" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
    <bc-container :class="[`${baseCss}-tabs-panels`, 'overflow-auto']">
      <slot />
    </bc-container>
    <bc-reactive-style>
    .{{ baseCss }}[data-tabs-id="{{ id }}"] .bc-tabs-tabs-buttons-button-selected
    {
      color: var(--tabs-{{ makeUiColorVariant(color, 'solid') }}-light);
    }
    .bc-app-theme-dark .{{ baseCss }}[data-tabs-id="{{ id }}"] .bc-tabs-tabs-buttons-button-selected
    {
      color: var(--tabs-{{ makeUiColorVariant(color, 'solid') }}-dark);
    }
    </bc-reactive-style>
  </bc-container>
</template>
<script>
import { Fragment } from 'vue'
import methods from '../../mixins/methods'

export default {
  name: 'BcTabs',
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-tabs-${this.uuid()}`,
      baseCss: this.componentBaseCss('tabs'),
      tabsPanels: []
    }
  },
  emits: [
    'update:default-tab'
  ],
  watch: {
    defaultTab () {
      this.getTabsPanels().forEach(tabPanel => {
        const tabToSelect = parseInt(tabPanel.getAttribute('data-tabs-panel'), 10)
        tabPanel.classList[tabToSelect === this.defaultTab ? 'remove' : 'add']('hidden')
      })
    }
  },
  computed: {
    // the tab in the Tab order: the selected one, else the first enabled one
    focusableTab () {
      const panels = this.tabsPanels
      if (panels[this.defaultTab] && !panels[this.defaultTab].disabled) {
        return this.defaultTab
      }
      return Math.max(0, panels.findIndex(panel => !panel.disabled))
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        'cursor-default'
      ]
    },
    tabsButtonsCssClasses () {
      return [
        `${this.baseCss}-tabs-buttons`,
        this.makeFontSize(this.size),
        'select-none'
      ]
    },
    tabButtonWrapperCssClasses () {
      return [
        'pt-1',
        this.compact ? ['flex', 'flex-row-reverse', 'align-items-center', 'justify-content-center'] : 'block'
      ]
    },
    tabButtonLabelCssClasses () {
      return [
        `${this.baseCss}-tabs-buttons-button-label`,
        this.uppercase ? 'uppercase' : null,
        this.makeFontWeight(this.fontWeight),
        'px-1',
        'truncate',
        'transition-all',
        'transition-duration-300'
      ]
    },
    selectedTabMarkerCssClasses () {
      return [
        `${this.baseCss}-tabs-buttons-button-selected-tab-marker`,
        this.makeUiColorVariant(this.color, 'solid'),
        'm-auto',
        'mt-1',
        'transition-all',
        'transition-duration-300'
      ]
    },
    tabButtonIconCssClasses () {
      return [
        `${this.baseCss}-tabs-buttons-button-icon`,
        'transition-all',
        'transition-duration-300'
      ]
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    compact: {
      type: Boolean,
      default: false
    },
    defaultTab: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    fontWeight: {
      type: String,
      default: 'semibold'
    },
    uppercase: {
      type: Boolean,
      default: true
    },
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    selectedTabMarkerHeight: {
      type: Number,
      default: 3
    },
    tabPanelHeight: {
      type: String
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.tabsPanels = this.getTabsPanelVNodes().map(tabsPanel => {
        const props = tabsPanel.props || {}
        return {
          label: props.label,
          icon: props.icon || null,
          // a valueless attribute (<bc-tabs-panel disabled>) arrives as ''
          disabled: props.disabled === '' || !!props.disabled || null
        }
      })
      this.getTabsPanels().forEach((panel, index) => {
        panel.setAttribute('data-tabs-panel', index.toString())
        // the panels are the slot's elements: their ids and labels are set here
        panel.id = this.panelId(index)
        panel.setAttribute('aria-labelledby', this.tabId(index))
        panel.setAttribute('tabindex', '0')
        if (index === this.defaultTab) {
          panel.classList.remove('hidden')
        }
        panel.style.height = this.tabPanelHeight
      })
    },
    // the <bc-tabs-panel> vnodes of the default slot, written out or from v-for/<template> (fragments)
    getTabsPanelVNodes () {
      const collect = vnodes => vnodes.reduce((panels, vnode) => {
        if (vnode.type === Fragment && Array.isArray(vnode.children)) {
          return panels.concat(collect(vnode.children))
        }
        return vnode.type && vnode.type.name === 'BcTabsPanel' ? panels.concat(vnode) : panels
      }, [])
      return this.$slots.default ? collect(this.$slots.default()) : []
    },
    getTabsPanels () {
      return this.$el.querySelectorAll('.bc-tabs-panel')
    },
    tabId (index) {
      return `${this.id}-tab-${index}`
    },
    panelId (index) {
      return `${this.id}-panel-${index}`
    },
    // arrows (wrapping), Home and End move to an enabled tab and select it, Enter and Space select the focused one
    onTabKeyDown ($event, index) {
      const key = $event.key
      if (key === 'Enter' || key === ' ') {
        $event.preventDefault()
        this.selectTab(index)
        return
      }
      const count = this.tabsPanels.length
      const steps = {
        ArrowRight: 1,
        ArrowLeft: -1
      }
      let target = null
      if (key in steps) {
        target = this.nextEnabledTab(index, steps[key])
      } else if (key === 'Home') {
        target = this.nextEnabledTab(count - 1, 1)
      } else if (key === 'End') {
        target = this.nextEnabledTab(0, -1)
      }
      if (target === null) {
        return
      }
      $event.preventDefault()
      this.selectTab(target)
      const tab = this.$el.querySelector(`[data-tab-index="${target}"]`)
      if (tab) {
        tab.focus()
      }
    },
    // the next enabled tab from index in direction (wrapping), null when there is none
    nextEnabledTab (index, direction) {
      const count = this.tabsPanels.length
      const candidates = Array.from({ length: count }, (item, step) => ((index + direction * (step + 1)) % count + count) % count)
      const found = candidates.find(candidate => !this.tabsPanels[candidate].disabled)
      return found === undefined ? null : found
    },
    selectTab (index) {
      if (this.tabsPanels[index] && this.tabsPanels[index].disabled) {
        return
      }
      if (index !== this.defaultTab) {
        this.$emit('update:default-tab', index)
      }
    },
    isTabSelected (index) {
      return this.defaultTab === index
    },
    tabButtonCssClasses (tabPanel, index) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-tabs-buttons-button`,
        this.isTabSelected(index) ? [`${baseCss}-tabs-buttons-button-selected`, 'cursor-default', this.makeUiColorVariant(this.color, 'solid')] : ['cursor-pointer'],
        tabPanel.disabled ? 'disabled' : null
      ]
    }
  }
}
</script>
<style>
.bc-tabs .bc-tabs-tabs-buttons-button-selected-tab-marker:not(.w-full)
{
  width: 0;
}

.bc-tabs .bc-tabs-tabs-buttons-button-selected .bc-tabs-tabs-buttons-button-selected-tab-marker
{
  width: 100%;
}

.bc-tabs .bc-tabs-tabs-buttons-button
{
  background: var(--bg-tab-button);
}

.bc-app-theme-dark .bc-tabs .bc-tabs-tabs-buttons-button
{
  background: var(--bg-tab-button-dark);
}

.bc-app-theme-dark .bc-tabs .bc-tabs-tabs-buttons-button-selected
{
  background: var(--bg-tab-button-selected-dark);
}

/* keyboard focus on a tab */
.bc-tabs .bc-tabs-tabs-buttons-button:focus-visible
{
  outline: none;
  box-shadow: inset 0 0 0 2px currentColor;
}
</style>
