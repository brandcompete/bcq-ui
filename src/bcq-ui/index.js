import './styles/normalize.css'
import './styles/animation.css'
import './styles/border.css'
import './styles/effects.css'
import './styles/elevation.css'
import './styles/flexbox.css'
import './styles/grid.css'
import './styles/interactivity.css'
import './styles/layout.css'
import './styles/sizing.css'
import './styles/spacing.css'
import './styles/table-layout.css'
import './styles/transform.css'
import './styles/transition.css'
import './styles/typography.css'
import './styles/colors.css'
import './styles/tooltip.css'
import './styles/css-slider.css'
import './styles/liquid-glass.css'
// last: the responsive variants override the plain utility classes
import './styles/responsive.css'
import Installer from './components/bcq-ui.js'
import * as components from './components'
import { setAppDefaults } from './utils/defaults.js'
import { applyTheme } from './utils/theme.js'

// app.use(BcqUi, { locale, ruleMessages, defaults, theme }): the options are the app's defaults; theme: base colors
// (or a createTheme() result) applied to the page
function BcqUi (Vue, options = {}) {
  setAppDefaults(Vue, options)
  if (options.theme) {
    applyTheme(options.theme)
  }
  Vue.use(Installer, {
    components
  })
}

export default BcqUi

// every component and directive by name, for apps that import (or auto-import) only what they use:
// import { BcBtn, vTooltip } from '@martin.ivanov.brandcompete/bcq-ui'
export * from './components'
export * from './directives'
// the event bus, for apps that want one of their own (app.use(BcqUi) creates this.$emitter otherwise)
export { createEmitter } from './utils/emitter.js'
// this.$bcq (app.use(BcqUi) creates it), for apps without the plugin
export { createBcqApi } from './utils/api.js'
// this.$bcq and this.$emitter in <script setup>: const bcq = useBcq()
export { useBcq, useEmitter } from './utils/composables.js'
// the app's defaults for apps without app.use(BcqUi): app.use(BcqDefaults, { locale, defaults })
export { BcqDefaults } from './utils/defaults.js'
// theming: the variables of colors, built-in or custom, from base colors
export { applyTheme, contrastRatio, createTheme, themeToCss } from './utils/theme.js'
// the pickers' date and time helpers
export { addDays, addMonths, daysBetween, formatDate, formatRelativeTime, formatTime, isoWeek, localeFormat, parseDate, parseTime, toDate, toIso } from './utils/dates.js'
