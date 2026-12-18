<template>
  <bc-container tag="nav" :aria-label="currentLabels.navigation" :class="componentCssClasses" :style="componentStyle" @focusin="hidden = false">
    <bc-container display="flex" :class="[`${baseCss}-items`, 'w-full', 'h-full', 'justify-content-center']">
      <component
        v-for="(item, index) in items"
        :key="item.value !== undefined ? item.value : index"
        :is="itemTag(item)"
        :type="itemTag(item) === 'button' ? 'button' : null"
        :href="itemTag(item) === 'a' ? itemHref(item) : null"
        :target="itemTag(item) === 'a' && item.target ? item.target : null"
        :disabled="itemTag(item) === 'button' && item.disabled ? true : null"
        :aria-disabled="itemTag(item) === 'a' && item.disabled ? 'true' : null"
        :tabindex="itemTag(item) === 'a' && item.disabled ? -1 : null"
        :aria-current="index === activeIndex ? 'page' : null"
        :aria-label="showLabel(index) ? null : item.label"
        :title="showLabel(index) ? null : item.label"
        :class="itemCssClasses(item, index)"
        @click="onItemClick(item, index, $event)">
        <span :class="indicatorCssClasses(index)">
          <bc-badge v-if="hasBadge(item)" :value="badgeValue(item)" :color="badgeColor" :visible="true" :offset="0" :class="[`${baseCss}-badge`, item.badge === true ? `${baseCss}-badge-dot` : null]">
            <bc-icon :name="itemIcon(item, index)" :provider="iconProvider" :class="[makeFontSize(iconSize), 'block']" />
          </bc-badge>
          <bc-icon v-else :name="itemIcon(item, index)" :provider="iconProvider" :class="[makeFontSize(iconSize), 'block']" />
        </span>
        <span v-if="showLabel(index)" :class="labelCssClasses(index)" v-text="item.label" />
      </component>
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBadge from '../badge/badge.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  navigation: 'Main navigation'
}

// scrolled further than this (px) in one direction, hide-on-scroll hides or shows the bar
const SCROLL_THRESHOLD = 8

export default {
  name: 'BcBottomNavigation',
  components: {
    BcBadge,
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('bottom-navigation'),
      hidden: false,
      lastScroll: 0,
      scrollElement: null
    }
  },
  emits: [
    'update:value',
    'select'
  ],
  watch: {
    hideOnScroll () {
      this.bindScroll()
    },
    scrollTarget () {
      this.bindScroll()
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.fixed ? `${baseCss}-fixed` : 'relative',
        this.hidden ? `${baseCss}-hidden` : null,
        this.border ? `${baseCss}-border` : null,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        'block',
        'w-full',
        'select-none'
      ]
    },
    componentStyle () {
      return {
        height: this.height,
        '--bc-bottom-navigation-height': this.height,
        '--bc-bottom-navigation-max-item-width': this.maxItemWidth,
        zIndex: this.fixed ? this.zIndex : null
      }
    },
    router () {
      // read from the app config: this.$router itself warns when it isn't installed
      return this.useRouter ? this.$.appContext.config.globalProperties.$router || null : null
    },
    // the value decides; without one (or no item with it), the item whose "to" matches the route (the longest match)
    activeIndex () {
      const byValue = this.value === undefined || this.value === null ? -1 : this.items.findIndex(item => item.value === this.value)
      if (byValue > -1 || !this.router) {
        return byValue
      }
      const path = this.router.currentRoute.value.path
      let best = -1
      let bestLength = -1
      this.items.forEach((item, index) => {
        if (!item.to) {
          return
        }
        const target = this.router.resolve(item.to).path
        const matches = target === path || (target !== '/' && path.startsWith(`${target.replace(/\/$/, '')}/`))
        if (matches && target.length > bestLength) {
          best = index
          bestLength = target.length
        }
      })
      return best
    }
  },
  props: {
    badgeColor: {
      type: String,
      default: 'danger'
    },
    border: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fixed: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: '64px'
    },
    hideOnScroll: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSize: {
      type: String,
      default: 'xl'
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labelVisibility: {
      type: String,
      default: 'always'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    maxItemWidth: {
      type: String,
      default: '168px'
    },
    roundness: {
      type: String,
      default: 'none'
    },
    scrollTarget: {
      type: String
    },
    useRouter: {
      type: Boolean,
      default: true
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    variant: {
      type: String,
      default: 'soft'
    },
    zIndex: {
      type: Number,
      default: 900
    }
  },
  mounted () {
    this.bindScroll()
  },
  unmounted () {
    this.unbindScroll()
  },
  methods: {
    itemTag (item) {
      return item.href || item.to ? 'a' : 'button'
    },
    itemHref (item) {
      if (item.href) {
        return item.href
      }
      return this.router ? this.router.resolve(item.to).href : item.to
    },
    itemIcon (item, index) {
      return index === this.activeIndex && item.activeIcon ? item.activeIcon : item.icon
    },
    hasBadge (item) {
      return item.badge !== undefined && item.badge !== null && item.badge !== false && item.badge !== ''
    },
    badgeValue (item) {
      return item.badge === true ? '' : item.badge
    },
    showLabel (index) {
      if (this.labelVisibility === 'never') {
        return false
      }
      return this.labelVisibility !== 'selected' || index === this.activeIndex
    },
    itemCssClasses (item, index) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-item`,
        index === this.activeIndex ? `${baseCss}-item-active` : null,
        item.disabled ? 'disabled' : 'cursor-pointer',
        'flex',
        'flex-column',
        'align-items-center',
        'justify-content-center',
        'h-full',
        'relative'
      ]
    },
    indicatorCssClasses (index) {
      return [
        `${this.baseCss}-indicator`,
        index === this.activeIndex ? this.makeUiColorVariant(this.color, this.variant) : null,
        'flex',
        'align-items-center',
        'justify-content-center',
        'border-round-full',
        'transition-all',
        'transition-duration-200'
      ]
    },
    labelCssClasses (index) {
      return [
        `${this.baseCss}-label`,
        'text-xs',
        'truncate',
        'mt-1',
        index === this.activeIndex ? 'font-semibold' : null
      ]
    },
    onItemClick (item, index, $event) {
      if (item.disabled) {
        $event.preventDefault()
        return
      }
      this.$emit('select', { item, index, $event })
      if (item.value !== undefined && item.value !== this.value) {
        this.$emit('update:value', item.value)
      }
      // router links: modified clicks (new tab, ...) and other targets stay with the browser
      const modified = $event.metaKey || $event.ctrlKey || $event.shiftKey || $event.altKey || $event.button !== 0
      if (item.to && !item.href && this.router && !modified && !item.target) {
        $event.preventDefault()
        this.router.push(item.to)
      }
    },
    // hide-on-scroll: scrolling down hides the bar, scrolling up (or focusing it) shows it again
    bindScroll () {
      this.unbindScroll()
      this.hidden = false
      if (!this.hideOnScroll || typeof window === 'undefined') {
        return
      }
      const element = this.scrollTarget ? document.querySelector(this.scrollTarget) : window
      if (!element) {
        return
      }
      this.scrollElement = element
      this.lastScroll = this.scrollPosition()
      element.addEventListener('scroll', this.onScroll, { passive: true })
    },
    unbindScroll () {
      if (this.scrollElement) {
        this.scrollElement.removeEventListener('scroll', this.onScroll)
        this.scrollElement = null
      }
    },
    scrollPosition () {
      const element = this.scrollElement
      if (!element) {
        return 0
      }
      return element === window ? window.scrollY : element.scrollTop
    },
    // scrolled to the end: nothing more to scroll down
    isAtScrollEnd (position) {
      const element = this.scrollElement
      const max = element === window ? document.documentElement.scrollHeight - window.innerHeight : element.scrollHeight - element.clientHeight
      return position >= max - 1
    },
    onScroll () {
      const position = this.scrollPosition()
      const delta = position - this.lastScroll
      if (Math.abs(delta) < SCROLL_THRESHOLD) {
        return
      }
      this.lastScroll = position
      // no showing at the end: a bar in the flow gives its space back when it hides, the content grows, and the browser
      // pulls the scroll position back, which would read as scrolling up, show the bar, and so on
      if (delta < 0 && this.isAtScrollEnd(position)) {
        return
      }
      this.hidden = delta > 0 && position > 0
    }
  }
}
</script>
<style>
/* flex-shrink: at the bottom of a flex column (an app layout) it keeps its height */
.bc-bottom-navigation
{
  flex-shrink: 0;
  background: var(--card-background-light);
  transition: transform 0.25s ease, margin-bottom 0.25s ease;
}

.bc-app-theme-dark .bc-bottom-navigation
{
  background: var(--card-background-dark);
}

.bc-bottom-navigation.bc-bottom-navigation-border
{
  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.08);
}

.bc-app-theme-dark .bc-bottom-navigation.bc-bottom-navigation-border
{
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.bc-bottom-navigation.bc-bottom-navigation-fixed
{
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  box-sizing: content-box;
  padding-bottom: env(safe-area-inset-bottom);
}

.bc-bottom-navigation.bc-bottom-navigation-hidden
{
  transform: translateY(100%);
}

/* in the flow, the bar also gives its space back */
.bc-bottom-navigation.bc-bottom-navigation-hidden:not(.bc-bottom-navigation-fixed)
{
  margin-bottom: calc(-1 * var(--bc-bottom-navigation-height));
}

.bc-bottom-navigation .bc-bottom-navigation-item
{
  flex: 1 1 0;
  min-width: 0;
  max-width: var(--bc-bottom-navigation-max-item-width, 168px);
  padding: 0 4px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: none;
  opacity: 0.75;
  -webkit-tap-highlight-color: transparent;
}

.bc-bottom-navigation .bc-bottom-navigation-item.bc-bottom-navigation-item-active
{
  opacity: 1;
}

.bc-bottom-navigation .bc-bottom-navigation-item:hover:not(.disabled)
{
  opacity: 1;
}

.bc-bottom-navigation .bc-bottom-navigation-item.disabled
{
  opacity: 0.35;
  cursor: default;
}

.bc-bottom-navigation .bc-bottom-navigation-item:focus-visible
{
  outline: none;
}

.bc-bottom-navigation .bc-bottom-navigation-item:focus-visible .bc-bottom-navigation-indicator
{
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.bc-bottom-navigation .bc-bottom-navigation-indicator
{
  width: 56px;
  height: 30px;
}

.bc-bottom-navigation .bc-bottom-navigation-label
{
  max-width: 100%;
  line-height: 1.2;
}

/* the badge starts near the icon's right edge (not over it), ringed in the bar's color to stand apart from the icon */
.bc-bottom-navigation .bc-bottom-navigation-badge .bc-badge-value
{
  top: -5px !important;
  right: auto !important;
  left: calc(100% - 8px);
  margin: 0 !important;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  font-size: 10px;
  box-shadow: 0 0 0 2px var(--card-background-light);
}

.bc-app-theme-dark .bc-bottom-navigation .bc-bottom-navigation-badge .bc-badge-value
{
  box-shadow: 0 0 0 2px var(--card-background-dark);
}

/* a dot badge: no text, small, on the icon's corner */
.bc-bottom-navigation .bc-bottom-navigation-badge-dot .bc-badge-value
{
  top: -1px !important;
  left: calc(100% - 6px);
  min-width: 8px !important;
  width: 8px !important;
  height: 8px !important;
  padding: 0 !important;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-bottom-navigation
  {
    transition: none;
  }
}
</style>
