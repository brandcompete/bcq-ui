import { getCurrentInstance, useId } from 'vue'
import { appEmitter } from '../utils/emitter.js'
import { SETTINGS_KEY, appDefault } from '../utils/defaults.js'

const methods = {
  // the app's settings (app.use(BcqUi, { locale, defaults })), null without any
  inject: {
    bcqSettings: {
      from: SETTINGS_KEY,
      default: null
    }
  },
  methods: {
    // the app's default for one of this component's props (undefined without one); props the tag doesn't set get it
    // anyway, this is for merging, e.g. the app's labels under the tag's own
    appDefault (prop) {
      return appDefault(this.bcqSettings, this.$options.name, prop)
    },
    // the app's event bus (this.$emitter): the app's own, the one app.use(BcqUi) created, or (components imported
    // without the plugin) one created on first use; read on every call, see appEmitter()
    getEmitter () {
      return appEmitter(this.$.appContext.app)
    },
    gcd (a, b) {
      return b ? this.gcd(b, a % b) : a
    },
    calculateAspectRatio (width, height) {
      const divisor = this.gcd(width, height)
      return width / divisor + "/" + height / divisor
    },
    percentage (partial, total) {
      return (100 * partial) / total
    },
    awaitForElement (selector) {
      return new Promise(resolve => {
        if (document.querySelector(selector)) {
          return resolve(document.querySelector(selector))
        }
        const observer = new MutationObserver(mutations => {
          if (document.querySelector(selector)) {
            observer.disconnect()
            resolve(document.querySelector(selector))
          }
        })
        observer.observe(document.body, {childList: true, subtree: true})
      })
    },
    componentBaseCss (name = '', additionalCssClasses = []) {
      return `bc-${name}${additionalCssClasses.length ? ' ' + additionalCssClasses.join(' ') : ''}`
    },
    // <recycle-scroller> (vue-virtual-scroller) always renders a resize detector (vue-resize's div.resize-observer,
    // tabindex -1, no role) inside it: in a table, rowgroup or listbox that is a child these roles don't allow, so it
    // is hidden from assistive technology; call after the scroller renders
    hideScrollerHelpers (root) {
      if (root && root.querySelectorAll) {
        root.querySelectorAll('.resize-observer:not([aria-hidden])').forEach(element => element.setAttribute('aria-hidden', 'true'))
      }
    },
    // whether a teleport can be moved to its target (a selector or an element) after mounting: Vue throws without one
    hasTeleportTarget (target) {
      return typeof target !== 'string' || !!document.querySelector(target)
    },
    // an id for the component's elements. While the component is created (data()) it comes from Vue, so the server and
    // the browser get the same one (hydration); later, e.g. in an event handler, only the browser runs: a random one
    uuid () {
      if (getCurrentInstance()) {
        return useId()
      }
      return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
        (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
      )
    },
    // for v-bind: no href key at all without a value, as even an undefined or null one replaces the href <router-link>
    // creates from its to
    makeHref (href) {
      return href === undefined || href === null ? {} : { href }
    },
    makeUiColorVariant (color, variant) {
      return `bg-${color}-${variant}`
    },
    makeUiLightnessColor (color, lightness) {
      return `text-${color}${lightness ? '-' + lightness : ''}`
    },
    makeFontSize (size = 'sm') {
      return `text-${size}`
    },
    makeBorderRadius (roundness = 'sm') {
      return `border-round-${roundness}`
    },
    makeElevation (elevation = 'sm') {
      return `shadow-${elevation}`
    },
    makeFontWeight (weight) {
      return `font-${weight}`
    },
    sleep (milliseconds = 1000) {
      return new Promise(resolve => setTimeout(resolve, milliseconds))
    },
    makeAnimation (animation = 'pulse') {
      return `animate-${animation}`
    },
    makeOpacity (opacity) {
      return `opacity-${opacity}`
    },
    makeXAlign (align) {
      return `text-${align}`
    }
  }
}

export default methods
