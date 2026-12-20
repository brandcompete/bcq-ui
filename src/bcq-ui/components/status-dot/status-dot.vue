<template>
  <!-- a presence or health dot. With a visible text (show-label or the slot) the dot is decorative and the text says it;
       without one, the dot is an image named by its label -->
  <span
    :role="hasText ? null : 'img'"
    :aria-label="hasText ? null : currentLabel"
    :title="tooltip && !hasText ? currentLabel : null"
    :class="componentCssClasses"
    :style="componentStyle">
    <span aria-hidden="true" :class="[`${baseCss}-dot`, pulse ? `${baseCss}-pulse` : null, ring ? `${baseCss}-ring` : null]" />
    <span v-if="hasText" :class="[`${baseCss}-text`, makeFontSize(fontSize)]">
      <slot>{{ currentLabel }}</slot>
    </span>
  </span>
</template>
<script>
import methods from '../../mixins/methods'

const DEFAULT_LABELS = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline'
}

// each status's color: a theme color name
const STATUS_COLORS = {
  online: 'success',
  away: 'caution',
  busy: 'danger',
  offline: 'secondary'
}

const SIZES = {
  xs: '6px',
  sm: '8px',
  md: '10px',
  lg: '12px',
  xl: '16px'
}

// a color name that isn't a CSS color is a theme color (--bg-<name>-solid)
const THEME_COLOR = /^[a-z][a-z0-9-]*$/

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcStatusDot',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('status-dot')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.status}`,
        'inline-flex',
        'align-items-center',
        'align-middle'
      ]
    },
    // the color for both themes: a theme color's solid shades, or one CSS color
    componentStyle () {
      const color = this.color || STATUS_COLORS[this.status] || 'secondary'
      const isCssColor = typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', color) : false
      const isTheme = THEME_COLOR.test(color) && !isCssColor
      return {
        '--bc-status-dot-size': SIZES[this.size] || this.size,
        '--bc-status-dot-color-light': isTheme ? `var(--bg-${color}-solid)` : color,
        '--bc-status-dot-color-dark': isTheme ? `var(--bg-${color}-solid-dark)` : color,
        '--bc-status-dot-ring-color': this.ringColor || null
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentLabel () {
      return this.label || this.currentLabels[this.status] || this.status
    },
    hasText () {
      return this.showLabel || !!this.$slots.default
    }
  },
  props: {
    // a theme color name or any CSS color, instead of the status's own
    color: {
      type: String
    },
    // the visible text's size (with show-label or the slot)
    fontSize: {
      type: String,
      default: 'sm'
    },
    // what screen readers hear (and the visible text); without it, the status's text from labels
    label: {
      type: String
    },
    // the built-in statuses' texts, merged over { online, away, busy, offline }
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // a ring spreading out now and then (off under reduced motion)
    pulse: {
      type: Boolean,
      default: false
    },
    // a gap in the page's background around the dot, e.g. on an avatar or an image
    ring: {
      type: Boolean,
      default: false
    },
    // the ring's color; the theme's background by default
    ringColor: {
      type: String
    },
    // shows the label next to the dot
    showLabel: {
      type: Boolean,
      default: false
    },
    // xs, sm, md, lg, xl or any CSS length
    size: {
      type: String,
      default: 'sm'
    },
    // online, away, busy, offline, or a name of your own (give it a color and a label)
    status: {
      type: String,
      default: 'online'
    },
    // the label as the dot's title (without a visible text)
    tooltip: {
      type: Boolean,
      default: true
    }
  }
}
</script>
<style>
.bc-status-dot
{
  --bc-status-dot-color: var(--bc-status-dot-color-light);
  --bc-status-dot-ring: var(--bc-status-dot-ring-color, var(--bg-theme-light, #fff));
  gap: 0.4em;
  line-height: 1;
}

.bc-app-theme-dark .bc-status-dot
{
  --bc-status-dot-color: var(--bc-status-dot-color-dark);
  --bc-status-dot-ring: var(--bc-status-dot-ring-color, var(--bg-theme-dark, #121212));
}

/* on a card: the card's background */
.bc-card .bc-status-dot
{
  --bc-status-dot-ring: var(--bc-status-dot-ring-color, var(--card-background-light));
}

.bc-app-theme-dark .bc-card .bc-status-dot
{
  --bc-status-dot-ring: var(--bc-status-dot-ring-color, var(--card-background-dark));
}

.bc-status-dot .bc-status-dot-dot
{
  position: relative;
  flex-shrink: 0;
  width: var(--bc-status-dot-size);
  height: var(--bc-status-dot-size);
  border-radius: 50%;
  background: var(--bc-status-dot-color);
}

.bc-status-dot .bc-status-dot-ring
{
  box-shadow: 0 0 0 max(2px, calc(var(--bc-status-dot-size) * 0.18)) var(--bc-status-dot-ring);
}

/* offline: a hollow dot, so it doesn't rely on its grey alone */
.bc-status-dot-offline .bc-status-dot-dot
{
  background: var(--bc-status-dot-ring);
  border: max(2px, calc(var(--bc-status-dot-size) * 0.22)) solid var(--bc-status-dot-color);
  box-sizing: border-box;
}

/* busy: a bar across, as presence indicators draw "do not disturb" */
.bc-status-dot-busy .bc-status-dot-dot::before
{
  content: '';
  position: absolute;
  left: 22%;
  right: 22%;
  top: 50%;
  height: max(1px, calc(var(--bc-status-dot-size) * 0.18));
  transform: translateY(-50%);
  border-radius: 999px;
  background: var(--bc-status-dot-ring);
}

.bc-status-dot .bc-status-dot-pulse::after
{
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--bc-status-dot-color);
  animation: bc-status-dot-pulse 2s ease-out infinite;
}

@keyframes bc-status-dot-pulse
{
  0%
  {
    transform: scale(1);
    opacity: 0.6;
  }

  70%,
  100%
  {
    transform: scale(2.6);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-status-dot .bc-status-dot-pulse::after
  {
    animation: none;
    opacity: 0;
  }
}
</style>
