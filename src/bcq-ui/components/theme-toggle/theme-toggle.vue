<template>
  <!-- a toggle button (aria-pressed: the dark theme is on); the sun turns into a moon -->
  <button type="button" :disabled="disabled" :aria-pressed="currentDark ? 'true' : 'false'" :aria-label="currentLabels.dark" :title="currentLabels.dark" :class="componentCssClasses" @click="toggle">
    <svg viewBox="0 0 24 24" aria-hidden="true" :class="[`${baseCss}-icon`, 'block']">
      <mask :id="maskId">
        <rect x="0" y="0" width="24" height="24" fill="#fff" />
        <circle :class="[`${baseCss}-cut`]" cx="24" cy="10" r="6" fill="#000" />
      </mask>
      <!-- the mask on a group: on the scaled body it would scale with it and bite into the sun -->
      <g :mask="`url(#${maskId})`">
        <circle :class="[`${baseCss}-body`]" cx="12" cy="12" r="9" fill="currentColor" />
      </g>
      <g :class="[`${baseCss}-rays`]" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line v-for="angle in rayAngles" :key="angle" x1="12" y1="1.5" x2="12" y2="3.5" :transform="`rotate(${angle} 12 12)`" />
      </g>
    </svg>
  </button>
</template>
<script>
import methods from '../../mixins/methods'

const DEFAULT_LABELS = {
  dark: 'Dark theme'
}

// on <html> during a view transition, so the circle reveal only replaces the browser's own cross-fade for it
const TRANSITION_CLASS = 'bc-theme-toggle-transition'

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcThemeToggle',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('theme-toggle'),
      maskId: `bc-theme-toggle-mask-${this.uuid()}`,
      // mirrors v-model:dark, so the toggle also works without it
      currentDark: this.dark,
      // a click (or a stored choice) wins over follow-system
      chosen: false,
      rayAngles: [0, 45, 90, 135, 180, 225, 270, 315]
    }
  },
  emits: [
    'update:dark'
  ],
  watch: {
    dark (value) {
      this.currentDark = value
    }
  },
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.size}`,
        this.currentDark ? `${baseCss}-dark` : null,
        this.makeUiColorVariant(this.color, this.variant),
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        this.disabled && !this.inert ? 'disabled' : null,
        this.inert ? ['cursor-default', 'pointer-events-none'] : 'cursor-pointer',
        'inline-flex',
        'align-items-center',
        'justify-content-center',
        'align-middle',
        'relative',
        'select-none',
        'transition-all',
        'transition-ease-out'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    dark: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    // without a stored choice: the system's light or dark setting, followed until clicked
    followSystem: {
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
    roundness: {
      type: String,
      default: 'full'
    },
    size: {
      type: String,
      default: 'md'
    },
    // localStorage key keeping the choice ("true"/"false"), read on mounting
    storageKey: {
      type: String
    },
    variant: {
      type: String,
      default: 'ghost'
    },
    // the new theme spreads from the button in a circle (View Transitions API; else, and under reduced motion, at once)
    viewTransition: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    const stored = this.readStored()
    if (stored !== null) {
      this.chosen = true
      this.setDark(stored)
    } else if (this.followSystem) {
      this.systemQuery = window.matchMedia('(prefers-color-scheme: dark)')
      this.systemQuery.addEventListener('change', this.onSystemChange)
      this.setDark(this.systemQuery.matches)
    }
  },
  beforeUnmount () {
    if (this.systemQuery) {
      this.systemQuery.removeEventListener('change', this.onSystemChange)
    }
  },
  methods: {
    // public: switches the theme, as a click does
    toggle () {
      if (this.disabled || this.inert) {
        return
      }
      this.chosen = true
      const dark = !this.currentDark
      this.writeStored(dark)
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!this.viewTransition || !document.startViewTransition || reduced) {
        this.setDark(dark)
        return
      }
      this.revealFromButton(dark)
    },
    setDark (dark) {
      if (dark === this.currentDark) {
        return
      }
      this.currentDark = dark
      this.$emit('update:dark', dark)
    },
    // the page's new look grows in a circle from the button's center to the farthest corner
    revealFromButton (dark) {
      const box = this.$el.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      const root = document.documentElement
      root.classList.add(TRANSITION_CLASS)
      // the callback must leave the new theme rendered: the parent updates its prop, then the DOM in the next tick
      const transition = document.startViewTransition(() => {
        this.setDark(dark)
        return this.$nextTick()
      })
      transition.ready.then(() => {
        root.animate({
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
        }, {
          duration: 500,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)'
        })
      }).catch(() => {})
      transition.finished.finally(() => root.classList.remove(TRANSITION_CLASS))
    },
    onSystemChange ($event) {
      if (!this.chosen) {
        this.setDark($event.matches)
      }
    },
    readStored () {
      if (!this.storageKey) {
        return null
      }
      try {
        const value = localStorage.getItem(this.storageKey)
        return value === 'true' ? true : value === 'false' ? false : null
      } catch (error) {
        return null
      }
    },
    writeStored (dark) {
      if (!this.storageKey) {
        return
      }
      try {
        localStorage.setItem(this.storageKey, String(dark))
      } catch (error) {
        // private mode or storage full: the choice lasts for this page only
      }
    }
  }
}
</script>
<style>
.bc-theme-toggle
{
  --bc-theme-toggle-size: 36px;
  width: var(--bc-theme-toggle-size);
  height: var(--bc-theme-toggle-size);
  padding: 0;
  border: 0;
  font: inherit;
  -webkit-tap-highlight-color: transparent;
}

.bc-theme-toggle-xs
{
  --bc-theme-toggle-size: 28px;
}

.bc-theme-toggle-sm
{
  --bc-theme-toggle-size: 32px;
}

.bc-theme-toggle-lg
{
  --bc-theme-toggle-size: 44px;
}

.bc-theme-toggle-xl
{
  --bc-theme-toggle-size: 52px;
}

.bc-theme-toggle .bc-theme-toggle-icon
{
  width: 60%;
  height: 60%;
  overflow: visible;
}

/* keyboard focus: a ring as box-shadow, as bc-btn's */
.bc-theme-toggle:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .bc-theme-toggle:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

/* sun: a small body with rays; moon: a big body with a bite out of it, no rays */
.bc-theme-toggle .bc-theme-toggle-body,
.bc-theme-toggle .bc-theme-toggle-cut,
.bc-theme-toggle .bc-theme-toggle-rays
{
  transform-box: view-box;
  transform-origin: 12px 12px;
  transition: transform 0.5s cubic-bezier(0.5, 1.4, 0.4, 1), opacity 0.3s ease;
}

.bc-theme-toggle .bc-theme-toggle-body
{
  transform: scale(0.55);
}

.bc-theme-toggle .bc-theme-toggle-rays
{
  transform: rotate(0deg) scale(1);
}

.bc-theme-toggle.bc-theme-toggle-dark .bc-theme-toggle-body
{
  transform: scale(1);
}

.bc-theme-toggle.bc-theme-toggle-dark .bc-theme-toggle-cut
{
  transform: translateX(-7px);
}

.bc-theme-toggle.bc-theme-toggle-dark .bc-theme-toggle-rays
{
  transform: rotate(90deg) scale(0.4);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-theme-toggle .bc-theme-toggle-body,
  .bc-theme-toggle .bc-theme-toggle-cut,
  .bc-theme-toggle .bc-theme-toggle-rays
  {
    transition: none;
  }
}

/* the circle reveal replaces the browser's cross-fade, only for the toggle's own transition */
.bc-theme-toggle-transition::view-transition-old(root),
.bc-theme-toggle-transition::view-transition-new(root)
{
  animation: none;
  mix-blend-mode: normal;
}
</style>
