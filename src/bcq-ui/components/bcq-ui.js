import AspectRatio from '../directives/aspect-ratio.js'
import Blur from '../directives/blur.js'
import ClickOutside from '../directives/click-outside.js'
import DefaultBtn from '../directives/default-btn.js'
import GradientText from '../directives/gradient-text.js'
import Intersect from '../directives/intersect.js'
import LiquidGlass from '../directives/liquid-glass.js'
import Mask from '../directives/mask.js'
import ScrollLock from '../directives/scroll-lock.js'
import Tooltip from '../directives/tooltip.js'
import Resize from '../directives/resize.js'
import Ripple from '../directives/ripple.js'
import Shortcut from '../directives/shortcut.js'
import { appEmitter } from '../utils/emitter.js'
import { createBcqApi } from '../utils/api.js'

const BcUi = {
  // no installed flag of its own: app.use() already installs a plugin once per app, and a flag here would leave a
  // second app on the page without components
  install (Vue, opts = {}) {
    // this.$emitter, unless the app has its own, and this.$bcq over it
    appEmitter(Vue)
    if (!Vue.config.globalProperties.$bcq) {
      Vue.config.globalProperties.$bcq = createBcqApi(Vue)
    }
    Vue.directive('aspect-ratio', AspectRatio)
    Vue.directive('blur', Blur)
    Vue.directive('click-outside', ClickOutside)
    Vue.directive('default-btn', DefaultBtn)
    Vue.directive('gradient-text', GradientText)
    Vue.directive('intersect', Intersect)
    Vue.directive('liquid-glass', LiquidGlass)
    Vue.directive('mask', Mask)
    Vue.directive('scroll-lock', ScrollLock)
    Vue.directive('tooltip', Tooltip)
    Vue.directive('resize', Resize)
    Vue.directive('ripple', Ripple)
    Vue.directive('shortcut', Shortcut)

    if (opts.components) {
      Object.keys(opts.components).forEach(key => {
        const c = opts.components[key]
        // opts.components also contains this plugin (BcqUi)
        if (c !== BcUi) {
          Vue.component(c.name, c)
        }
      })
    }
  }
}

export default BcUi
