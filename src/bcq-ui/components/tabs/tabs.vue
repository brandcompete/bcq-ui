<template>
  <bc-container :data-tabs-id="id" v-if="$slots.default()[0]" :inert="inert" :class="componentCssClasses">
    <bc-container :class="tabsButtonsCssClasses" :style="tabsButtonsStyle" v-if="tabsPanels.length">
      <!-- the WAI-ARIA tabs pattern: one Tab stop (the selected tab), arrow keys move between the tabs and select them -->
      <bc-table-layout role="tablist" :aria-orientation="isVertical ? 'vertical' : null" equal-cells :x-align="isVertical ? null : 'center'">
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
            <bc-container aria-hidden="true" :style="selectedTabMarkerStyle" :class="selectedTabMarkerCssClasses" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
    <bc-container :class="[`${baseCss}-tabs-panels`, swipeable ? null : 'overflow-auto']">
      <!-- swipeable: the panels are the slides of a carousel following the selected tab (see bc-tabs-panel) -->
      <bc-carousel
        v-if="swipeable"
        ref="carousel"
        :slide="defaultTab"
        :arrows="false"
        :dots="false"
        :keyboard="false"
        :mouse-drag="false"
        :carousel-role="false"
        :disabled="disabled"
        auto-height
        roundness="none"
        @update:slide="onSwipe">
        <slot />
      </bc-carousel>
      <slot v-else />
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
import BcCarousel from '../carousel/carousel.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcTabs',
  components: {
    BcCarousel,
    BcContainer,
    BcIcon,
    BcReactiveStyle,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  // the panels read swipeable and register with its carousel
  provide () {
    return {
      bcTabs: this
    }
  },
  data () {
    return {
      id: `bc-tabs-${this.uuid()}`,
      baseCss: this.componentBaseCss('tabs'),
      tabsPanels: [],
      // the viewport is narrower than wrap-below: vertical tabs show horizontally
      narrow: false,
      narrowQuery: null
    }
  },
  emits: [
    'update:default-tab'
  ],
  watch: {
    wrapBelow () {
      this.watchViewport()
    },
    // the panels are rendered again, inside or outside the carousel
    swipeable () {
      this.$nextTick(() => {
        this.init()
      })
    },
    defaultTab () {
      // swipeable: the carousel follows the slide prop
      if (this.swipeable) {
        return
      }
      this.getTabsPanels().forEach(tabPanel => {
        const tabToSelect = parseInt(tabPanel.getAttribute('data-tabs-panel'), 10)
        tabPanel.classList[tabToSelect === this.defaultTab ? 'remove' : 'add']('hidden')
      })
    }
  },
  computed: {
    isVertical () {
      return this.vertical && !this.narrow
    },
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
        this.isVertical ? [`${this.baseCss}-vertical`, `${this.baseCss}-vertical-${this.placement === 'end' ? 'end' : 'start'}`] : null,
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
    tabsButtonsStyle () {
      return this.isVertical ? { width: this.tabsWidth } : null
    },
    // a bar under the tab, or on vertical tabs a line on the edge next to the panels
    selectedTabMarkerStyle () {
      const size = `${this.selectedTabMarkerHeight}px`
      return this.isVertical ? { width: size } : { height: size }
    },
    tabButtonWrapperCssClasses () {
      return [
        'pt-1',
        this.compact ? ['flex', 'flex-row-reverse', 'align-items-center', 'justify-content-center'] : [`${this.baseCss}-tabs-buttons-button-stacked`, 'block']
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
    swipeable: {
      type: Boolean,
      default: false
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
    placement: {
      type: String,
      default: 'start'
    },
    selectedTabMarkerHeight: {
      type: Number,
      default: 3
    },
    tabPanelHeight: {
      type: String
    },
    tabsWidth: {
      type: String,
      default: 'max-content'
    },
    vertical: {
      type: Boolean,
      default: false
    },
    wrapBelow: {
      type: Number,
      default: 0
    }
  },
  mounted () {
    this.init()
    this.watchViewport()
  },
  beforeUnmount () {
    this.unwatchViewport()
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
    // vertical tabs turn horizontal on viewports narrower than wrap-below
    watchViewport () {
      this.unwatchViewport()
      if (!this.wrapBelow || typeof window === 'undefined' || !window.matchMedia) {
        this.narrow = false
        return
      }
      const query = window.matchMedia(`(max-width: ${this.wrapBelow - 0.02}px)`)
      this.narrowQuery = query
      this.narrow = query.matches
      query.addEventListener('change', this.onViewportChange)
    },
    unwatchViewport () {
      if (this.narrowQuery) {
        this.narrowQuery.removeEventListener('change', this.onViewportChange)
        this.narrowQuery = null
      }
    },
    onViewportChange ($event) {
      this.narrow = $event.matches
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
    // arrows (wrapping; Up/Down on vertical tabs, Left/Right otherwise), Home and End move to an enabled tab and select it, Enter and Space select the focused one
    onTabKeyDown ($event, index) {
      const key = $event.key
      if (key === 'Enter' || key === ' ') {
        $event.preventDefault()
        this.selectTab(index)
        return
      }
      const count = this.tabsPanels.length
      const steps = this.isVertical
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: 1, ArrowLeft: -1 }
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
    // a swipe to a disabled tab goes on to the next enabled one in that direction; the carousel then follows the
    // selected tab, so it snaps back when there is none (or without v-model nothing changes)
    onSwipe (index) {
      const direction = index > this.defaultTab ? 1 : -1
      const count = this.tabsPanels.length
      const steps = Array.from({ length: count }, (item, step) => index + direction * step).filter(candidate => candidate >= 0 && candidate < count)
      const target = steps.find(candidate => this.tabsPanels[candidate] && !this.tabsPanels[candidate].disabled)
      if (target !== undefined && target !== this.defaultTab) {
        this.$emit('update:default-tab', target)
      }
      this.$nextTick(() => {
        const carousel = this.$refs.carousel
        if (carousel && carousel.currentIndex !== this.defaultTab) {
          carousel.goTo(this.defaultTab)
        }
      })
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

/* vertical: the tab list as a column next to the panels (placement end: on the right) */
.bc-tabs.bc-tabs-vertical
{
  align-items: stretch;
  display: flex;
}

.bc-tabs.bc-tabs-vertical-end
{
  flex-direction: row-reverse;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons
{
  flex-shrink: 0;
  max-width: 50%;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-panels
{
  flex-grow: 1;
  min-width: 0;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons .table-layout,
.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons .table-layout-row
{
  display: flex;
  flex-direction: column;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons-button
{
  display: block;
  padding: 4px 12px 8px 8px;
  position: relative;
  text-align: start;
}

.bc-tabs.bc-tabs-vertical-end .bc-tabs-tabs-buttons-button
{
  padding: 4px 8px 8px 12px;
}

/* the label above the icon (not compact): both centered, as on horizontal tabs */
.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons-button-stacked
{
  text-align: center;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons-button > .flex
{
  justify-content: flex-end;
}

/* the marker: a line on the edge facing the panels, growing from the middle */
.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons-button-selected-tab-marker
{
  height: 0;
  margin: 0;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.bc-tabs.bc-tabs-vertical-end .bc-tabs-tabs-buttons-button-selected-tab-marker
{
  left: 0;
  right: auto;
}

.bc-tabs.bc-tabs-vertical .bc-tabs-tabs-buttons-button-selected .bc-tabs-tabs-buttons-button-selected-tab-marker
{
  height: 100%;
}
</style>
