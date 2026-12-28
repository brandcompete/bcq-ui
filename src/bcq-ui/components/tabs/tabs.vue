<template>
  <bc-container :data-tabs-id="id" v-if="$slots.default()[0]" :inert="inert" :class="componentCssClasses">
    <bc-container :class="tabsButtonsCssClasses" :style="tabsButtonsStyle" v-if="tabsPanels.length">
      <!-- scroll buttons: hidden from screen readers and the Tab order, the arrow keys already reach every tab; mousedown.prevent
           keeps a click from focusing them (a focused aria-hidden element is an error) -->
      <button
        v-if="showScrollButtons"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        :title="currentLabels.previous"
        :disabled="!canScrollPrevious"
        :class="scrollButtonCssClasses('previous')"
        @mousedown.prevent
        @click="scrollTabs(-1)">
        <bc-icon :name="previousIcon" :provider="iconsProvider" />
      </button>
      <div ref="scroller" :class="tabsScrollerCssClasses" @scroll="updateScrollState">
        <!-- the WAI-ARIA tabs pattern: one Tab stop (the selected tab), arrow keys move between the tabs and select them -->
        <bc-table-layout role="tablist" :aria-orientation="isVertical ? 'vertical' : null" equal-cells :x-align="isVertical ? null : 'center'" :style="tabListStyle">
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
              <!-- the marker on the edge facing the panels: above the label on bottom tabs -->
              <bc-container aria-hidden="true" v-if="isBottom" :style="selectedTabMarkerStyle" :class="selectedTabMarkerCssClasses" />
              <bc-container :class="tabButtonWrapperCssClasses">
                <bc-container :class="tabButtonLabelCssClasses">{{ tabPanel.label }}</bc-container>
                <bc-container :class="tabButtonIconCssClasses" v-if="tabPanel.icon">
                  <bc-icon :name="tabPanel.icon" :provider="iconsProvider" />
                </bc-container>
              </bc-container>
              <bc-container aria-hidden="true" v-if="!isBottom" :style="selectedTabMarkerStyle" :class="selectedTabMarkerCssClasses" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
      </div>
      <button
        v-if="showScrollButtons"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        :title="currentLabels.next"
        :disabled="!canScrollNext"
        :class="scrollButtonCssClasses('next')"
        @mousedown.prevent
        @click="scrollTabs(1)">
        <bc-icon :name="nextIcon" :provider="iconsProvider" />
      </button>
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

const DEFAULT_LABELS = {
  previous: 'Scroll tabs back',
  next: 'Scroll tabs forward'
}

// px added to the longest label, so the labels of scrolling tabs don't touch
const TAB_SPACING = 16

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
      narrowQuery: null,
      // scrollable: the width every tab needs for its label, and whether they fit
      minTabWidth: 0,
      overflowing: false,
      canScrollPrevious: false,
      canScrollNext: false,
      resizeObserver: null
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
    // the tabs' widths depend on these
    measureKey () {
      this.$nextTick(() => {
        this.measureTabs()
      })
    },
    defaultTab () {
      this.$nextTick(() => {
        this.scrollTabIntoView(this.defaultTab, true)
      })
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
    // horizontal tabs below the panels (vertical tabs use start/end)
    isBottom () {
      return !this.isVertical && this.placement === 'bottom'
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isScrollable () {
      return this.scrollable && !this.isVertical
    },
    showScrollButtons () {
      return this.isScrollable && this.overflowing
    },
    measureKey () {
      return [this.isScrollable, this.compact, this.size, this.fontWeight, this.uppercase, this.tabsPanels.map(panel => `${panel.label}|${panel.icon}`).join(',')].join(';')
    },
    // every tab at least as wide as the longest label; the list scrolls when they don't fit
    tabListStyle () {
      return this.isScrollable && this.minTabWidth ? { minWidth: `${this.minTabWidth * this.tabsPanels.length}px` } : null
    },
    tabsScrollerCssClasses () {
      return [
        `${this.baseCss}-tabs-scroller`,
        this.isScrollable ? `${this.baseCss}-tabs-scroller-scrollable` : null
      ]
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
        this.isBottom ? `${this.baseCss}-bottom` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        'cursor-default'
      ]
    },
    tabsButtonsCssClasses () {
      return [
        `${this.baseCss}-tabs-buttons`,
        this.makeFontSize(this.size),
        this.isScrollable ? 'flex' : null,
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
        this.isBottom ? 'pb-1' : 'pt-1',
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
        this.isBottom ? 'mb-1' : 'mt-1',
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
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    nextIcon: {
      type: String,
      default: 'chevron-right'
    },
    previousIcon: {
      type: String,
      default: 'chevron-left'
    },
    scrollable: {
      type: Boolean,
      default: true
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
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.measureTabs()
      })
      this.resizeObserver.observe(this.$el)
    }
    // the labels' widths change once web fonts arrive
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.measureTabs()
      })
    }
    this.$nextTick(() => {
      this.measureTabs()
      this.scrollTabIntoView(this.defaultTab, false)
    })
  },
  beforeUnmount () {
    this.unwatchViewport()
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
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
    // the widest tab at its content's width: the tab list is laid out once without fixed equal cells, read and restored
    // in the same task, so nothing of it is painted
    measureTabs () {
      const scroller = this.$refs.scroller
      if (!this.isScrollable || !scroller) {
        this.minTabWidth = 0
        this.overflowing = false
        return
      }
      const tabList = scroller.firstElementChild
      const measuringCss = `${this.baseCss}-tabs-measuring`
      tabList.classList.add(measuringCss)
      const widths = Array.from(tabList.querySelectorAll('[role="tab"]')).map(tab => tab.getBoundingClientRect().width)
      tabList.classList.remove(measuringCss)
      const widest = Math.max(0, ...widths)
      // hidden (e.g. inside a closed panel): measured again once it shows
      this.minTabWidth = widest ? Math.ceil(widest) + TAB_SPACING : 0
      this.overflowing = this.minTabWidth * this.tabsPanels.length > this.$el.clientWidth + 1
      this.$nextTick(() => {
        this.updateScrollState()
      })
    },
    updateScrollState () {
      const scroller = this.$refs.scroller
      if (!scroller || !this.overflowing) {
        this.canScrollPrevious = false
        this.canScrollNext = false
        return
      }
      this.canScrollPrevious = scroller.scrollLeft > 1
      this.canScrollNext = scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1
    },
    scrollBehavior (smooth) {
      const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      return smooth && !reduced ? 'smooth' : 'auto'
    },
    // a scroll button moves by the visible width, less one tab so the next view keeps some context
    scrollTabs (direction) {
      const scroller = this.$refs.scroller
      if (!scroller) {
        return
      }
      const distance = Math.max(scroller.clientWidth - this.minTabWidth, this.minTabWidth)
      scroller.scrollBy({ left: direction * distance, behavior: this.scrollBehavior(true) })
    },
    // scrollLeft, not scrollIntoView(), which would scroll the page too
    scrollTabIntoView (index, smooth) {
      const scroller = this.$refs.scroller
      if (!this.overflowing || !scroller) {
        return
      }
      const tab = scroller.querySelector(`[data-tab-index="${index}"]`)
      if (!tab) {
        return
      }
      const scrollerRect = scroller.getBoundingClientRect()
      const tabRect = tab.getBoundingClientRect()
      const start = tabRect.left - scrollerRect.left + scroller.scrollLeft
      const end = start + tabRect.width
      let left = null
      if (start < scroller.scrollLeft) {
        left = start
      } else if (end > scroller.scrollLeft + scroller.clientWidth) {
        left = end - scroller.clientWidth
      }
      if (left !== null) {
        scroller.scrollTo({ left, behavior: this.scrollBehavior(smooth) })
      }
    },
    scrollButtonCssClasses (direction) {
      return [
        `${this.baseCss}-scroll-button`,
        `${this.baseCss}-scroll-button-${direction}`,
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer'
      ]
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
        tab.focus({ preventScroll: true })
        this.scrollTabIntoView(target, true)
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

/* scrollable: the tab list scrolls sideways between the scroll buttons; inline-size containment keeps its width out
   of the tabs' intrinsic size, so a long list never widens a grid column or flex item around the tabs */
.bc-tabs .bc-tabs-tabs-scroller
{
  flex-grow: 1;
  min-width: 0;
}

.bc-tabs .bc-tabs-tabs-scroller-scrollable
{
  contain: inline-size;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.bc-tabs .bc-tabs-tabs-scroller-scrollable::-webkit-scrollbar
{
  display: none;
}

/* measureTabs(): every tab at its content's width */
.bc-tabs .bc-tabs-tabs-measuring
{
  min-width: 0 !important;
  table-layout: auto;
  width: max-content;
}

.bc-tabs .bc-tabs-scroll-button
{
  background: var(--bg-tab-button);
  border: none;
  color: inherit;
  flex-shrink: 0;
  font-size: 1.5em;
  padding: 0;
  width: 1.5em;
}

.bc-app-theme-dark .bc-tabs .bc-tabs-scroll-button
{
  background: var(--bg-tab-button-dark);
}

.bc-tabs .bc-tabs-scroll-button:disabled
{
  cursor: default;
  opacity: 0.3;
}

/* keyboard focus on a tab */
.bc-tabs .bc-tabs-tabs-buttons-button:focus-visible
{
  outline: none;
  box-shadow: inset 0 0 0 2px currentColor;
}

/* placement bottom: the tab list below the panels (first in the DOM still, as the tabs pattern expects) */
.bc-tabs.bc-tabs-bottom
{
  display: flex;
  flex-direction: column-reverse;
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
