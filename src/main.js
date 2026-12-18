import { createApp, h } from 'vue'
import App from './app.vue'
import router from './helpers/router.js'
import axios from 'axios'
import VueAxios from 'vue-axios'

import {
  RecycleScroller
} from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'

import {
  createPinia
} from 'pinia'

import './bcq-ui/styles/variables.css'
import BcqUi from './lib.js'
import '@mdi/font/css/materialdesignicons.css'

import en from './helpers/en.js'
import icons from './helpers/icons.js'
import config from './helpers/config.js'

import CodeChunk from '@/components/code-chunk/index.vue'
import SectionMd from '@/components/section-md/index.vue'
import Toolbar from '@/components/toolbar/index.vue'
import ColorSwatches from '@/components/color-swatches/index.vue'
import UiCategoryPage from '@/components/ui-category-page/index.vue'
import UtilityCssClassesOthers from '@/components/utility-css-classes-others/index.vue'
import Sitemap from '@/components/sitemap/index.vue'
import FlatCard from '@/components/flat-card/index.vue'
import SyntaxHighlight from '@/components/syntax-highlight/index.vue'
import InstallBcq from '@/components/install-bcq/index.vue'
import ComponentWorkInProgress from '@/components/component-work-in-progress/index.vue'
import CodeFiles from '@/components/code-files/index.vue'
import ValidationDemo from '@/components/validation-demo/index.vue'

import methods from '@/mixins/methods.js'
import computed from '@/mixins/computed.js'

const app = createApp({
  render: () => h(App),
  mixins: [
    methods,
    computed
  ],
  created () {
    if (this.getConfig.showLoadingOverlayInHttpRequests) {
      this.addAxiosInterceptors()
    }
    if (this.getConfig.showAjaxBarInHttpRequests) {
      this.addAjaxBar()
    }
  },
  watch: {
    '$route.path' (path) {
      if (!this.hasTrailingSlash(path) && this.getConfig.addTrailingSlashToUrl) {
        // keep vue-router's history state ({ back, current, forward, position, scroll }):
        // replacing it breaks the next push/replace (it rebuilds the url from state.current)
        const { search, hash } = window.location
        const current = `${path}/${search}${hash}`
        window.history.replaceState({ ...window.history.state, current }, '', current)
      }
    }
  },
  methods: {
    // bc-ajax-bar (in App.vue) runs while requests and page navigations (lazy page chunks) are under way;
    // only the response handlers stop it: a rejected request goes through them too
    addAjaxBar () {
      const emitter = this.$emitter
      const interceptors = this.$http.interceptors
      interceptors.request.use(config => {
        emitter.emit('bc-ajax-bar:start')
        return config
      })
      interceptors.response.use(response => {
        emitter.emit('bc-ajax-bar:stop')
        return response
      }, error => {
        emitter.emit('bc-ajax-bar:stop')
        return Promise.reject(error)
      })
      this.$router.beforeEach(() => {
        emitter.emit('bc-ajax-bar:start')
      })
      this.$router.afterEach(() => {
        emitter.emit('bc-ajax-bar:stop')
      })
      this.$router.onError(() => {
        emitter.emit('bc-ajax-bar:stop')
      })
    },
    addAxiosInterceptors () {
      const interceptors = this.$http.interceptors
      interceptors.request.use(config => {
        this.showLoadingOverlay()
        return config
      }, error => {
        this.hideLoadingOverlay()
        return Promise.reject(error)
      })
      interceptors.response.use(async response => {
        this.hideLoadingOverlay()
        return response
      }, error => {
        this.hideLoadingOverlay()
        return Promise.reject(error)
      })
    }
  }
})

app.component('RecycleScroller', RecycleScroller)

app.component('code-chunk', CodeChunk)
app.component('section-md', SectionMd)
app.component('toolbar', Toolbar)
app.component('color-swatches', ColorSwatches)
app.component('ui-category-page', UiCategoryPage)
app.component('utility-css-classes-others', UtilityCssClassesOthers)
app.component('sitemap', Sitemap)
app.component('flat-card', FlatCard)
app.component('syntax-highlight', SyntaxHighlight)
app.component('install-bcq', InstallBcq)
app.component('component-work-in-progress', ComponentWorkInProgress)
app.component('code-files', CodeFiles)
app.component('validation-demo', ValidationDemo)

app.config.globalProperties.$lang = en
app.config.globalProperties.$icons = icons
app.config.globalProperties.$config = config
// app.config.globalProperties.$dark = true
// no $emitter here: app.use(BcqUi) creates the event bus (the site runs on the library's own)

app
  .use(router)
  .use(createPinia())
  .use(VueAxios, axios)
  .use(BcqUi)
  .mount('#app')

// the snapshot (bcq-cli/ssr/index.html) is hidden while the app boots: mounting replaced it, so stop its safety timer
clearTimeout(window.__bcquiSsrBootTimer)
document.documentElement.classList.remove('ssr-booting')
