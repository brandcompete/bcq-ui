<template>
  <!-- not visible: slid out like hide-on-scroll, and inert (out of the Tab order) -->
  <div :class="componentCssClasses" :style="componentStyle" :inert="!visible" @focusin="hidden = false">
    <component
      :is="tag"
      :type="tag === 'button' ? type : null"
      :href="tag === 'a' ? linkHref : null"
      :target="tag === 'a' && target ? target : null"
      :disabled="tag === 'button' && disabled ? true : null"
      :aria-disabled="tag === 'a' && disabled ? 'true' : null"
      :tabindex="tag === 'a' && disabled ? -1 : null"
      :aria-label="showsLabel ? null : name"
      :title="showsLabel ? null : name"
      :class="buttonCssClasses"
      @click="onClick">
      <span :class="[`${baseCss}-icon`, 'inline-flex', 'align-items-center', 'justify-content-center']" aria-hidden="true">
        <slot>
          <bc-icon :name="icon" :provider="iconProvider" :size="1" />
        </slot>
      </span>
      <!-- shrunk while scrolling: the text stays in the DOM (the button's name), only out of view -->
      <span v-if="showsLabel" :class="[`${baseCss}-label`, 'font-semibold', 'white-space-nowrap', 'overflow-hidden']">
        <slot name="label">{{ label }}</slot>
      </span>
    </component>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'

// the button's name without a label
const DEFAULT_LABELS = {
  action: 'Main action'
}

// scrolled further than this (px) in one direction, hide-on-scroll and shrink-on-scroll react
const SCROLL_THRESHOLD = 8

export default {
  name: 'BcFab',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('fab'),
      // hide-on-scroll: slid out of view (still focusable: focusing it brings it back)
      hidden: false,
      // shrink-on-scroll: an extended FAB shown as the icon only
      shrunk: false,
      lastScroll: 0,
      scrollElement: null
    }
  },
  emits: [
    'click'
  ],
  watch: {
    hideOnScroll () {
      this.bindScroll()
    },
    shrinkOnScroll () {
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
    name () {
      return this.label || this.currentLabels.action
    },
    showsLabel () {
      return this.extended && Boolean(this.label || this.$slots.label)
    },
    router () {
      // read from the app config: this.$router itself warns when it isn't installed
      return this.$.appContext.config.globalProperties.$router || null
    },
    tag () {
      return this.href || this.to ? 'a' : 'button'
    },
    linkHref () {
      if (this.href) {
        return this.href
      }
      return this.router ? this.router.resolve(this.to).href : this.to
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.position}`,
        this.position !== 'static' ? [`${baseCss}-x-${this.xAlign}`, `${baseCss}-y-${this.yAlign}`] : null,
        this.hidden || !this.visible ? `${baseCss}-hidden` : null,
        this.position === 'static' ? 'inline-flex' : 'flex'
      ]
    },
    componentStyle () {
      const [x = 16, y = x] = this.offset
      return {
        '--bc-fab-offset-x': `${x}px`,
        '--bc-fab-offset-y': `${y}px`,
        zIndex: this.position === 'static' ? null : this.zIndex
      }
    },
    buttonCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-button`,
        `${baseCss}-${this.size}`,
        this.showsLabel ? `${baseCss}-extended` : null,
        this.showsLabel && this.shrunk ? `${baseCss}-shrunk` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        'inline-flex',
        'align-items-center',
        'justify-content-center',
        'relative',
        'select-none',
        'cursor-pointer'
      ]
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'lg'
    },
    extended: {
      type: Boolean,
      default: false
    },
    hideOnScroll: {
      type: Boolean,
      default: false
    },
    href: {
      type: String
    },
    icon: {
      type: String,
      default: 'plus'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    offset: {
      type: Array,
      default () {
        return [16, 16]
      }
    },
    position: {
      type: String,
      default: 'fixed',
      validator: value => {
        return [
          'fixed',
          'absolute',
          'static'
        ].includes(value)
      }
    },
    roundness: {
      type: String,
      default: 'full'
    },
    scrollTarget: {
      type: String
    },
    shrinkOnScroll: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'md'
    },
    target: {
      type: String
    },
    to: {
      type: [
        String,
        Object
      ]
    },
    type: {
      type: String,
      default: 'button'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    visible: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: 'right',
      validator: value => {
        return [
          'left',
          'center',
          'right'
        ].includes(value)
      }
    },
    yAlign: {
      type: String,
      default: 'bottom',
      validator: value => {
        return [
          'top',
          'bottom'
        ].includes(value)
      }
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
    onClick ($event) {
      if (this.disabled || this.inert) {
        $event.preventDefault()
        return
      }
      this.$emit('click', $event)
      // router links: modified clicks (new tab, ...) and other targets stay with the browser
      const modified = $event.metaKey || $event.ctrlKey || $event.shiftKey || $event.altKey || $event.button !== 0
      if (this.to && !this.href && this.router && !modified && !this.target) {
        $event.preventDefault()
        this.router.push(this.to)
      }
    },
    // hide-on-scroll / shrink-on-scroll: scrolling down hides or shrinks it, scrolling up (or focusing it) brings it back
    bindScroll () {
      this.unbindScroll()
      this.hidden = false
      this.shrunk = false
      if (!(this.hideOnScroll || this.shrinkOnScroll) || typeof window === 'undefined') {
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
    onScroll () {
      const position = this.scrollPosition()
      const delta = position - this.lastScroll
      if (Math.abs(delta) < SCROLL_THRESHOLD) {
        return
      }
      const down = delta > 0 && position > 0
      this.hidden = this.hideOnScroll && down
      this.shrunk = this.shrinkOnScroll && down
      this.lastScroll = position
    },
    // focuses the button (e.g. after a dialog it opened closes)
    focus () {
      const button = this.$el.firstElementChild
      if (button) {
        button.focus()
      }
    }
  }
}
</script>
<style>
/* the placement: offset from the edges, plus the safe area (notches, home indicator) of the side it sits on;
   --bc-fab-shift-x/-y center it and slide it out (hide-on-scroll), in one transform */
.bc-fab
{
  --bc-fab-shift-x: 0px;
  --bc-fab-shift-y: 0px;
  transform: translate(var(--bc-fab-shift-x), var(--bc-fab-shift-y));
  transition: transform 0.25s ease-out;
}

.bc-fab.bc-fab-fixed
{
  position: fixed;
}

.bc-fab.bc-fab-absolute
{
  position: absolute;
}

.bc-fab.bc-fab-static
{
  vertical-align: middle;
}

.bc-fab.bc-fab-x-left
{
  left: calc(var(--bc-fab-offset-x) + env(safe-area-inset-left, 0px));
}

.bc-fab.bc-fab-x-right
{
  right: calc(var(--bc-fab-offset-x) + env(safe-area-inset-right, 0px));
}

.bc-fab.bc-fab-x-center
{
  left: 50%;
  --bc-fab-shift-x: -50%;
}

.bc-fab.bc-fab-y-top
{
  top: calc(var(--bc-fab-offset-y) + env(safe-area-inset-top, 0px));
}

.bc-fab.bc-fab-y-bottom
{
  bottom: calc(var(--bc-fab-offset-y) + env(safe-area-inset-bottom, 0px));
}

/* slid out past its edge: its own height plus the offset (and the safe area) */
.bc-fab.bc-fab-hidden.bc-fab-y-bottom
{
  --bc-fab-shift-y: calc(100% + var(--bc-fab-offset-y) + env(safe-area-inset-bottom, 0px) + 16px);
}

.bc-fab.bc-fab-hidden.bc-fab-y-top
{
  --bc-fab-shift-y: calc(-100% - var(--bc-fab-offset-y) - env(safe-area-inset-top, 0px) - 16px);
}

/* sizes: the round button's diameter, the extended one's height */
.bc-fab .bc-fab-button
{
  --bc-fab-size: 56px;
  --bc-fab-icon-size: 24px;
  height: var(--bc-fab-size);
  min-width: var(--bc-fab-size);
  padding: 0;
  border: 0;
  font: inherit;
  text-decoration: none;
  transition: filter 0.15s, transform 0.15s, padding 0.25s ease-out, box-shadow 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.bc-fab .bc-fab-button.bc-fab-sm
{
  --bc-fab-size: 40px;
  --bc-fab-icon-size: 20px;
}

.bc-fab .bc-fab-button.bc-fab-lg
{
  --bc-fab-size: 72px;
  --bc-fab-icon-size: 32px;
}

.bc-fab .bc-fab-button:hover
{
  filter: brightness(1.08);
}

.bc-fab .bc-fab-button:active
{
  transform: scale(0.96);
}

/* the focus ring is a box-shadow; the browser's outline only goes where the outline variant doesn't draw its own */
.bc-fab .bc-fab-button:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-fab .bc-fab-button:focus:not([class*="-outline"])
{
  outline: none;
}

.bc-app-theme-dark .bc-fab .bc-fab-button:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

.bc-fab .bc-fab-button.disabled
{
  cursor: default;
  filter: none;
  transform: none;
}

.bc-fab .bc-fab-icon
{
  width: var(--bc-fab-size);
  height: var(--bc-fab-size);
  flex-shrink: 0;
  font-size: var(--bc-fab-icon-size);
}

/* extended: the icon, then the label up to the right padding; shrunk, the label folds away to the round button */
.bc-fab .bc-fab-button.bc-fab-extended
{
  padding-right: calc(var(--bc-fab-size) * 0.36);
}

.bc-fab .bc-fab-button.bc-fab-extended .bc-fab-icon
{
  width: calc(var(--bc-fab-size) * 0.78);
  margin-left: calc(var(--bc-fab-size) * 0.14);
}

.bc-fab .bc-fab-label
{
  display: inline-block;
  max-width: 20em;
  font-size: calc(var(--bc-fab-size) * 0.27);
  transition: max-width 0.25s ease-out, opacity 0.2s;
}

.bc-fab .bc-fab-button.bc-fab-shrunk
{
  padding-right: 0;
}

.bc-fab .bc-fab-button.bc-fab-shrunk .bc-fab-icon
{
  width: var(--bc-fab-size);
  margin-left: 0;
}

.bc-fab .bc-fab-button.bc-fab-shrunk .bc-fab-label
{
  max-width: 0;
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-fab,
  .bc-fab .bc-fab-button,
  .bc-fab .bc-fab-label
  {
    transition: none;
  }
}
</style>
