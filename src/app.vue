<template>
  <bc-app :dark="dark" :class="isHome ? 'site-home' : null" v-resize="onResize">
    <!-- the first Tab stop: past the site navigation to the page; #page-heading is always rendered (page-title, the home
         page), so the link has a target without script too -->
    <a href="#page-heading" :class="['skip-link', 'sr-only']" @click.prevent="focusPageHeading">{{ getLang.skipToContent }}</a>
    <!-- the home page: no sidebars (the left one floats over the page from the header's menu button) and the full width -->
    <bc-layout :main="isHome ? homeMain : undefined" :sidebar-right="sidebarRight" :sidebar-left="sidebarLeft" :floating-sidebars="floatingSidebars" :floating-sidebars-blocker-blur="getConfig.floatingSidebarsBlockerBlur">
      <template v-slot:header>
        <bc-table-layout y-align="middle">
          <bc-table-layout-row>
            <bc-table-layout-cell>
              <bc-heading tag="router-link" to="/" href="/" :divider="false" :margin="['ml-1', 'inline-block', 'vertical-align-middle']" font-size="sm">{{ getConfig.appName }}</bc-heading>
            </bc-table-layout-cell>
            <bc-table-layout-cell x-align="right">
              <bc-icon :name="$icons.npm" :class="['cursor-pointer', 'mr-2']" tag="a" aria-label="npm" :href="`https://www.npmjs.com/package/${getConfig.name}`" target="_blank" />
              <bc-icon :name="$icons.github" :class="['cursor-pointer', 'mr-2']" tag="a" aria-label="GitHub" :href="getConfig.repository.url.replace('.git', '')" target="_blank" />
              <bc-icon :name="$icons.search" :class="['cursor-pointer', 'mr-2']" role="button" tabindex="0" :aria-label="getLang.siteSearch.open" :title="siteSearchTitle" @click="siteSearchVisible = true" @keydown.enter="siteSearchVisible = true" @keydown.space.prevent="siteSearchVisible = true" />
              <bc-theme-toggle :dark="dark" :labels="{ dark: getLang.darkTheme }" size="xs" color="primary" variant="ghost" view-transition :class="['site-theme-toggle', 'align-middle']" @update:dark="setDark" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
      </template>
      <template v-slot:sidebar-left-controls>
        <bc-table-layout v-if="sidebarLeft.expanded" :class="['cursor-pointer', 'categories', 'white-space-nowrap', 'transition-all', 'transition-duration-500', 'opacity-70', 'hover:opacity-100']">
          <bc-table-layout-row>
            <bc-table-layout-cell :class="['white-space-nowrap']">
              <bc-icon :title="getLang[item.category]" :aria-label="getLang[item.category]" tag="router-link" :to="item.path" :name="$icons[item.icon]" v-for="(item, index) in sidebarLeftControls" :key="index" :class="['mr-2']" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
      </template>
      <template v-slot:sidebar-left>
        <logo />
        <site-navigation />
      </template>
      <template v-slot:main>
        <template v-if="!isHome">
          <bc-grid v-if="siteWorkInProgress" :class="['mb-3', 'mx-1']">
            <bc-grid-col :span="12">
              <bc-alert v-model:visible="siteWorkInProgress" :icon="$icons.info" color="discovery" variant="solid">{{ getLang.siteWorkInProgress }}</bc-alert>
            </bc-grid-col>
          </bc-grid>
          <page-title :page="page" />
          <bc-grid>
            <bc-grid-col :span="12">
              <section-md set-meta-content :class="['px-1', 'page-description', 'mb-4']" />
              <bc-reactive-style>
              .page-description a,
              .page-description code,
              a.page-link,
              .ui-colors .section-md a,
              .ui-colors .section-md code,
              .color-swatches .section-md a,
              .color-swatches .section-md code
              {
                font-weight: 600;
                color: {{ getConfig.homePageGradient[dark ? 0 : 1] }};
                text-decoration: none;
              }
              .page-description a:hover,
              a.page-link:hover
              {
                text-decoration: underline;
              }

              .page-description code
              {
                background: rgba(0, 0, 0, .05);
                padding: 0 2px;
                display: inline-block;
              }

              .bc-app-theme-dark .page-description code
              {
                background: rgba(255, 255, 255, .1);
              }

              /* code blocks (```bash in the markdown): the full width, long lines scroll, the text in the page's color
                 and weight, so the highlight.js colors show */
              .page-description pre
              {
                max-width: 100%;
                overflow-x: auto;
              }

              .page-description pre code
              {
                display: block;
                width: 100%;
                min-width: max-content;
                padding: 8px 12px;
                font-weight: 400;
                color: inherit;
              }
              </bc-reactive-style>
            </bc-grid-col>
          </bc-grid>
        </template>
        <router-view />
        <template v-if="!isHome">
          <documentation v-if="page && page.documentation && $route.name !== 'PageBcCategoryPage'" :docs="page.documentation" :page-title="page.meta.pageTitle" />
          <ui-category-page :category="$route.path.split('/')[1]" v-if="$route.name !== 'PageBcCategoryPage'" />
          <page-data :page="page" :class="['mb-4']" v-if="$config.showPageData" />
        </template>
      </template>
      <template v-slot:sidebar-right>
        <page-anchors @toggle-sidebar-right="onToggleSidebarRight" :links="page.meta.links" v-if="page && page.meta && page.meta.links" />
        <random-component />
      </template>
      <template v-slot:footer>
        <page-console />
      </template>
    </bc-layout>
    <bc-snackbar />
    <bc-notification />
    <bc-ajax-bar />
    <!-- back to top, once the page is scrolled down; hide-on-scroll: shown while scrolling back up; above the layout's footer
         (the page console, bc-layout's default footer-height of 42px; the home page has none). always mounted (visible, not v-if): a fab mounted
         while scrolling down would show until its first scroll event -->
    <bc-fab
      :visible="backToTopVisible"
      :offset="[16, isHome ? 16 : 58]"
      :icon="$icons.chevronUp"
      :label="getLang.backToTop"
      size="sm"
      variant="soft"
      elevation="md"
      hide-on-scroll
      @click="onBackToTop" />
    <bc-tooltip />
    <bc-loading-overlay :visible="loadingOverlay" event-bus />
    <bc-confirm-dialog />
    <bc-confetti />
    <bc-context-menu />
    <bc-svg-icon-sprite :color="dark ? '#fff' : '#000'" />
    <bc-navigator-online />
    <!-- on the command palette's demo page, ⌘K / Ctrl+K belongs to the demo -->
    <bc-command-palette
      ref="siteSearch"
      v-model:visible="siteSearchVisible"
      :items="siteSearchItems"
      :shortcut="getCurrentPath === '/ui/command-palette' ? null : 'mod+k'"
      :placeholder="getLang.siteSearch.placeholder"
      :no-results-text="getLang.siteSearch.noResults"
      @select="onSiteSearchSelect" />
  </bc-app>
</template>
<script>
import computed from './mixins/computed.js'
import methods from '@/mixins/methods.js'
import siteSearch from '@/mixins/site-search.js'
import PageTitle from './components/page-title/index.vue'
import Documentation from './components/documentation/index.vue'
import SiteNavigation from './components/site-navigation/index.vue'
import PageData from '@/components/page-data/index.vue'
import Logo from '@/components/logo/index.vue'
import PageAnchors from '@/components/page-anchors/index.vue'

import { START_LOCATION } from 'vue-router'

// scrolled further than this (px), the back to top button shows
const BACK_TO_TOP_SCROLL = 600

import {
  PageStore
} from './stores/page.js'
import UiCategoryPage from '@/components/ui-category-page/index.vue'
import RandomComponent from '@/components/random-component/index.vue'
import BcSvgIconSprite from '@/components/bc-svg-icon-sprite/index.vue'
import PageConsole from '@/components/page-console/index.vue'

export default {
  name: 'App',
  components: {
    Logo,
    PageData,
    PageTitle,
    PageAnchors,
    PageConsole,
    Documentation,
    BcSvgIconSprite,
    SiteNavigation,
    UiCategoryPage,
    RandomComponent
  },
  mixins: [
    methods,
    computed,
    siteSearch
  ],
  data () {
    return {
      floatingSidebars: false,
      loadingOverlay: false,
      siteWorkInProgress: this.$config.siteWorkInProgress,
      dark: this.$config.dark,
      page: null,
      siteSearchVisible: false,
      // scrolled further than BACK_TO_TOP_SCROLL px
      backToTopVisible: false,
      // the search icon's title with the shortcut (⌘+K on macOS, Ctrl+K elsewhere), from the palette once it is mounted
      siteSearchTitle: null,
      homeMain: {
        maxWidth: 'none',
        minWidth: '200px'
      },
      sidebarLeftControls: [{
        icon: 'home',
        path: '/',
        category: 'home'
      }, {
        icon: 'gettingStarted',
        path: '/getting-started',
        category: 'getting-started'
      }, {
        icon: 'content',
        path: '/content',
        category: 'content'
      }, {
        icon: 'ui',
        path: '/ui',
        category: 'ui'
      }, {
        icon: 'forms',
        path: '/forms',
        category: 'forms'
      }, {
        icon: 'directives',
        path: '/directives', // @todo: /directives
        category: 'directives'
      }, {
        icon: 'api',
        path: '/api',
        category: 'api'
      }, {
        icon: 'about',
        path: '/about',
        category: 'about'
      }],
      sidebarLeft: {
        width: 280,
        elevation: 'none',
        iconOpen: 'menu',
        iconClose: 'menu',
        expanded: true,
        zIndex: this.$config.defaultSidebarsZIndex,
        overflow: 'hidden'
      },
      sidebarRight: {
        width: 280,
        elevation: 'none',
        // pulls the sidebar in from the right / pushes it back
        iconOpen: 'chevron-double-left',
        iconClose: 'chevron-double-right',
        expanded: false,
        zIndex: this.$config.defaultSidebarsZIndex,
        overflow: 'hidden'
      }
    }
  },
  watch: {
    isHome () {
      this.onResize()
    },
    '$route' (route, previousRoute) {
      if (route.path === previousRoute.path) {
        return
      }
      this.scrollToTop()
      // a new page is silent for screen readers: once its heading is there, the focus moves to it (which reads it);
      // not on the first page, where the skip link is the first Tab stop
      if (previousRoute !== START_LOCATION) {
        this.focusPageHeading({ waitForNew: true })
      }
      this.$nextTick(() => {
        this.onResize()
      })
    },
    // an opened sidebar also closes the demo configurator's bottom sheet on phones (toolbar)
    'sidebarLeft.expanded' (expanded) {
      this.toggleSidebarsZIndexes('Left')
      if (expanded) {
        this.$emitter.emit('toolbar:close')
      }
    },
    'sidebarRight.expanded' (expanded) {
      this.toggleSidebarsZIndexes('Right')
      if (expanded) {
        this.$emitter.emit('toolbar:close')
      }
    },
    // leaving the home page with its floating sidebar open: the sidebar stays expanded (no watcher above runs) but stops
    // floating, so the page scroll lock it set must go too
    floatingSidebars () {
      this.toggleSidebarsZIndexes(this.sidebarRight.expanded ? 'Right' : 'Left')
    },
    dark () {
      this.toggleHighlightJsCssTheme()
    }
  },
  computed: {
    // by name: before the first navigation $route is START_LOCATION, whose path is '/' too
    isHome () {
      return this.$route.name === 'PageIndex'
    }
  },
  created () {
    this.bind()
  },
  mounted () {
    this.init()
    window.addEventListener('scroll', this.onWindowScroll, { passive: true })
  },
  unmounted () {
    window.removeEventListener('scroll', this.onWindowScroll)
  },
  methods: {
    // the page's h1, focusable by script only; waitForNew: wait (up to 5s) for the next page's heading (page-title keeps the same element,
    // so its text tells)
    focusPageHeading ({ waitForNew = false } = {}) {
      const previous = document.querySelector('main h1')
      const previousText = waitForNew && previous ? previous.textContent : null
      const started = Date.now()
      clearTimeout(this.pageHeadingTimer)
      const attempt = () => {
        const heading = document.querySelector('main h1')
        if (heading && heading.textContent !== previousText) {
          heading.setAttribute('tabindex', '-1')
          heading.focus({ preventScroll: true })
        } else if (Date.now() - started < 5000) {
          this.pageHeadingTimer = setTimeout(attempt, 100)
        }
      }
      attempt()
    },
    init () {
      this.siteSearchTitle = `${this.getLang.siteSearch.open} (${this.$refs.siteSearch.shortcutKeys('mod+k').join('+')})`
      this.toggleHighlightJsCssTheme()
      this.emulateVueRouterLinks()
      this.onResize()
      if (!this.getConfig.showPageData) {
        this.awaitForElement('main').then(main => {
          main.classList.add('mb-4')
        })
      }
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
    toggleSidebarsZIndexes (sidebar = 'Left') {
      const config = this.getConfig
      const body = this.body()
      const toggledSidebar = this[`sidebar${sidebar === 'Left' ? 'Right' : 'Left'}`]
      const overflowHidden = 'overflow-hidden'
      if (this.floatingSidebars && this[`sidebar${sidebar}`].expanded) {
        body.classList.add(overflowHidden)
        toggledSidebar.zIndex = config.defaultFloatingSidebarsCollapsedZIndex
      } else {
        body.classList.remove(overflowHidden)
        toggledSidebar.zIndex = config.defaultSidebarsZIndex
      }
    },
    bind () {
      PageStore().$subscribe((mutation, state) => {
        this.page = PageStore().getPageData()
      })
      this.$emitter.on('*', (type, data) => {
        const observedEvents = ['loading-overlay:show', 'loading-overlay:hide']
        switch (type) {
          case observedEvents[0]:
            this.loadingOverlay = true
            break
          case observedEvents[1]:
            this.loadingOverlay = false
            break
          case 'theme:toggle':
            this.toggleTheme()
            break
          // { side: 'left' | 'right', expanded } (the bc-layout demo page opens a collapsed sidebar to highlight it)
          case 'layout:sidebar':
            this[data.side === 'left' ? 'sidebarLeft' : 'sidebarRight'].expanded = data.expanded
            break
          // default:
            // console.log(`@${type}`, data)
        }
        if (observedEvents.includes(type)) {
          this.log(`@${type}`, 'bc-loading-overlay', data || null)
        }
      })
    },
    onWindowScroll () {
      this.backToTopVisible = window.scrollY > BACK_TO_TOP_SCROLL
    },
    // the page's heading takes the focus, which would otherwise stay on the button as it disappears
    onBackToTop () {
      this.scrollToTop()
      this.focusPageHeading()
    },
    onResize () {
      const width = this.viewport().width
      if (this.isHome) {
        this.sidebarLeft.expanded = false
        this.sidebarRight.expanded = false
        this.floatingSidebars = true
      } else if (width < this.getConfig.mobileThreshold) {
        this.sidebarLeft.expanded = false
        this.sidebarRight.expanded = false
        this.floatingSidebars = true
      } else {
        this.sidebarLeft.expanded = true
        this.floatingSidebars = false
      }
    },
    // the header's bc-theme-toggle; toggleTheme() also stores the choice
    setDark (dark) {
      if (dark !== this.dark) {
        this.toggleTheme()
      }
    },
    toggleTheme () {
      this.dark = !this.dark
      this.setLocalData(this.getLocalDataKeys.theme, this.dark)
    },
    onToggleSidebarRight ($event) {
      // this.sidebarRight.expanded = $event
    },
    toggleHighlightJsCssTheme () {
      const dark = this.dark
      const config = this.getConfig.highlightJs
      const stylesheetDark = config.stylesheetDark
      const stylesheetLight = config.stylesheetLight
      const attr = 'data-highlight-js'
      const href = `https://cdnjs.cloudflare.com/ajax/libs/highlight.js/${config.version}/styles/${dark ? stylesheetDark : stylesheetLight}.min.css`
      const stylesheetNode = document.querySelector(`link[${attr}]`)
      const _setDataAttribute = node => {
        node.setAttribute(attr, dark ? 'dark' : 'light')
      }
      const _setHrefAttribute = node => {
        node.setAttribute('href', href)
      }
      if (!stylesheetNode) {
        const css = document.createElement('link')
        css.setAttribute('rel', 'stylesheet')
        _setHrefAttribute(css)
        _setDataAttribute(css)
        document.querySelector('head').appendChild(css)
      } else {
        _setHrefAttribute(stylesheetNode)
        _setDataAttribute(stylesheetNode)
      }
    }
  }
}
</script>

<style>
/* the header's theme toggle: no padding, as big as the other header icons (24px), so the gaps between them are their
   8px margins; the negative margin moves the icons up to the sidebar toggle, leaving the same 8px there */
.site-theme-toggle.bc-theme-toggle
{
  --bc-theme-toggle-size: 24px;
  margin-right: -8px;
}

/* the home page hides the sidebar toggle: 8px from the edge, as the menu icon on the left */
.site-home .site-theme-toggle.bc-theme-toggle
{
  margin-right: 0;
}

.site-theme-toggle.bc-theme-toggle .bc-theme-toggle-icon
{
  width: 24px;
  height: 24px;
}

.skip-link:focus
{
  background: var(--bg-primary-solid);
  border-radius: 4px;
  clip: auto;
  color: var(--text-primary-solid);
  height: auto;
  left: 8px;
  margin: 0;
  padding: 8px 16px;
  top: 8px;
  width: auto;
  z-index: 2000;
}

.bc-app-theme-dark .skip-link:focus
{
  background: var(--bg-primary-solid-dark);
  color: var(--text-primary-solid-dark);
}

/* the home page has no right sidebar: its toggle (in the header while collapsed) is hidden */
.site-home .bc-layout-header > .bc-container ~ .bc-layout-header-toggle
{
  display: none;
}

/* no footer on the home page, which ends with its own call to action. hidden by css: bc-layout reads its footer slot
   in a computed, and $slots isn't reactive, so a slot left out by v-if would stay rendered */
.site-home .bc-layout-footer
{
  display: none;
}

main h1[tabindex="-1"]:focus,
#page-heading:focus
{
  outline: none;
}
</style>
