<template>
  <bc-container display="flex" :class="[baseCss, 'flex-column']">
<!--    <bc-container :class="['mb-2', `${baseCss}-search-field`]">-->
<!--      <bc-text-field clearable :icon-left="$icons.search" :placeholder="getLang.search" v-model:value="search" size="sm" @focusin="showSearchResults" @focusout="hideSearchResults" />-->
<!--    </bc-container>-->
    <bc-container ref="scroller" :class="[`${baseCss}-search-results`, 'overflow-auto']" @scroll.passive="updateFade">
      <!-- the branches of src/helpers/navigation.js -->
      <bc-treeview
        v-if="!searchFocused"
        v-model:opened="opened"
        :active="currentPath"
        :activatable-folders="false"
        :aria-label="getLang.pages"
        :items="treeItems"
        indent="12px"
        color="secondary"
        @item-click="onItemClick">
        <template v-slot:label="{ item, folder }">
          <template v-if="folder">{{ item.label }}</template>
          <!-- a real link (open in a new tab, copy the address); the keyboard is on the tree's rows -->
          <router-link v-else :to="item.value" :href="makeHref(item.value)" tabindex="-1" :data-route-path="makeDataRoutePathAttribute({ path: item.value })" :class="[`${baseCss}-link`, 'block', 'truncate']" @click="onLinkClick">{{ item.label }}</router-link>
        </template>
        <template v-slot:append="{ item, folder, active }">
          <span v-if="folder" :class="['text-xs', 'opacity-50', 'px-1']">{{ item.children.length }}</span>
          <template v-else-if="active">
            <bc-icon v-if="exampleCode" :name="$icons.stackblitz" :class="actionCssClasses" :title="getLang.openInStackBlitz" @click.stop.prevent="openExample()" />
            <bc-icon :name="$icons.github" :class="actionCssClasses" :title="getLang.viewPageOnGitHub" @click.stop.prevent="toGitHubPage(currentPath)" />
          </template>
        </template>
      </bc-treeview>
      <!-- old search -->
      <bc-container v-else>
        <bc-list v-if="searchRoutes.length">
          <bc-list-item v-for="(route, index) in searchRoutes" :key="index" tag="router-link" :href="makeHref(route.path)" :to="route.path">
            <bc-list-item-icon>
              <bc-icon :name="route.icon" :class="['opacity-80']" />
            </bc-list-item-icon>
            <bc-list-item-content>
              <bc-list-item-content-title>{{ removeForVue(route.meta.pageTitle) }}</bc-list-item-content-title>
              <bc-list-item-content-sub-title font-weight="bold" :class="['uppercase', 'opacity-50']">{{ route.category ? getLang[route.category] : route.meta.description }}</bc-list-item-content-sub-title>
            </bc-list-item-content>
          </bc-list-item>
        </bc-list>
        <bc-alert v-else :dismissible="false" :icon="$icons.alert" color="caution" variant="soft">
          <p :class="['font-bold']">{{ getLang.noDocumentationFound }}</p>
          <p :class="['opacity-75']">{{ getLang.tryDifferentSearch }}</p>
        </bc-alert>
      </bc-container>
      <!-- / old search -->
    </bc-container>
    <copyright-notice />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import CopyrightNotice from '@/components/copyright-notice/index.vue'
import { PageStore } from '../../stores/page.js'
import { CodeApiStore } from '../../stores/code-api.js'
import { makeNavigation } from '../../helpers/navigation.js'
import stackBlitz from '../../helpers/stackblitz.js'

// px of the list's fade at an edge with more to scroll (as the home page marquee's, vertical)
const FADE_SIZE = 48

// ms until an opened branch has its full height (the treeview's animation), before the list is scrolled to an item
const OPENING_TIME = 250

export default {
  name: 'SiteNavigation',
  components: {
    CopyrightNotice
  },
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'site-navigation',
      // the open branches
      opened: [],
      search: '',
      searchFocused: false,
      // the current page's runnable example (public/examples), loaded ahead so the click opens StackBlitz at once
      exampleCode: null,
      // the same with the Composition API, for StackBlitz when the samples are switched to it
      exampleComposition: null
    }
  },
  watch: {
    // the new page's branch opens (the ones the user opened stay open) and its item scrolls into view, however the page
    // was reached: a category page's card, a link in the text, the back button
    currentPath: {
      immediate: true,
      handler (path) {
        this.scrollToRoute(path)
      }
    },
    exampleUri: {
      immediate: true,
      handler (uri) {
        this.exampleCode = null
        this.exampleComposition = null
        if (uri) {
          stackBlitz.preload()
          this.$http(uri).then(response => {
            if (this.exampleUri === uri) {
              this.exampleCode = response.data
              const store = CodeApiStore()
              if (store.isConvertible(response.data)) {
                store.convert(response.data).then(converted => {
                  if (this.exampleUri === uri) {
                    this.exampleComposition = converted
                  }
                })
              }
            }
          })
        }
      }
    }
  },
  mounted () {
    this.init()
    // the site search (command palette) asks for the picked page's item, as a page load does
    this.$emitter.on('site-navigation:show-route', this.scrollToRoute)
    // the fades follow the list's height (window resized); new content comes through updated()
    this.resizeObserver = new ResizeObserver(() => this.updateFade())
    this.resizeObserver.observe(this.$refs.scroller.$el)
    // and the tree's height while a branch opens or closes
    this.resizeObserver.observe(this.$refs.scroller.$el.firstElementChild)
    this.updateFade()
  },
  updated () {
    this.updateFade()
  },
  beforeUnmount () {
    this.$emitter.off('site-navigation:show-route', this.scrollToRoute)
    this.resizeObserver.disconnect()
  },
  computed: {
    // without the trailing slash, which a first load has and a pushed route doesn't
    currentPath () {
      return this.$route.path.replace(/(.)\/$/, '$1')
    },
    branches () {
      return makeNavigation(this.getRoutes, this.getLang, this.$icons)
    },
    treeItems () {
      return this.branches.map(({ value, label, icon, routes }) => ({
        value,
        label,
        icon,
        children: routes.map(route => ({
          value: route.path,
          label: this.removeForVue(route.meta.pageTitle),
          icon: route.icon
        }))
      }))
    },
    actionCssClasses () {
      return [
        'flex-shrink-0',
        'cursor-pointer',
        'opacity-50',
        'hover:opacity-100',
        'transition-opacity',
        'transition-duration-300'
      ]
    },
    // the codeFiles entry with "stackblitz": true of the current page; the store still holds the previous page's
    // data while the next one loads, hence the title check
    exampleFile () {
      const page = PageStore().page
      const meta = this.$route.meta
      if (!page || !page.meta || !meta || page.meta.pageTitle !== meta.pageTitle) {
        return null
      }
      return ((page.config && page.config.codeFiles) || []).find(item => item.stackblitz) || null
    },
    exampleUri () {
      return this.exampleFile ? this.exampleFile.uri : null
    },
    searchRoutes () {
      // const routes = this.arrayUniqueBy(this.getRoutes, 'path')
      return this.arrayUniqueBy(this.getRoutes, 'path')
        .filter(route => route.render)
        .filter(route => route.meta)
        .filter(route => {
          const meta = route.meta
          const search = this.search
          const term = search ? search.toLowerCase() : ''
          return meta.pageTitle.toLowerCase().indexOf(term) > -1 ||
            meta.keywords.join(' ').toLowerCase().indexOf(term) > -1
        }).sort(this.sortArray('name'))
    }
  },
  methods: {
    toGitHubPage (slug, branch ='main', where = 'pages') {
      const url = `${this.getConfig.repository.url.replace('.git', '')}/tree/${branch}/src/${where}/${slug.replace('/', '')}.vue`
      window.open(url, '_blank')
    },
    init () {
      this.sleep(200).then(() => {
        this.scrollToRoute()
      })
    },
    openBranchOf (path) {
      const branch = this.branches.find(({ routes }) => routes.some(route => route.path === path))
      if (branch) {
        this.openBranch(branch.value)
      }
    },
    openBranch (value) {
      if (!this.opened.includes(value)) {
        this.opened = [...this.opened, value]
      }
    },
    // ctrl, cmd or shift + click: the browser opens the link elsewhere, the tree stays on the current page
    onLinkClick ($event) {
      if ($event.ctrlKey || $event.metaKey || $event.shiftKey) {
        $event.stopPropagation()
      }
    },
    // the keyboard and clicks next to the link; the link itself has already navigated
    onItemClick ({ item, $event }) {
      if (!item.children && !($event.type === 'click' && $event.target.closest('a'))) {
        this.$router.push(item.value)
      }
    },
    // the page's item in the middle of the list, unless it is in view already (e.g. clicked here); only the list scrolls
    // (scrollIntoView would move the page too)
    scrollToRoute (path = this.currentPath) {
      this.openBranchOf(path.replace(/(.)\/$/, '$1'))
      this.sleep(OPENING_TIME).then(() => {
        const scroller = this.$refs.scroller && this.$refs.scroller.$el
        const item = scroller && scroller.querySelector(this.getRouterLinkNode(path))
        if (!item) {
          return
        }
        const box = scroller.getBoundingClientRect()
        const itemBox = item.getBoundingClientRect()
        if (itemBox.top < box.top + FADE_SIZE || itemBox.bottom > box.bottom - FADE_SIZE) {
          scroller.scrollTo({ top: scroller.scrollTop + itemBox.top - box.top - (scroller.clientHeight - itemBox.height) / 2, behavior: 'smooth' })
        }
      })
    },
    openExample () {
      const title = this.removeForVue(this.$route.meta.pageTitle)
      stackBlitz.open({
        title: `${title} - ${this.getConfig.appName}`,
        description: this.getLang.stackBlitzDescription(title),
        code: (CodeApiStore().api === 'composition' && this.exampleComposition) || this.exampleCode,
        dark: !!document.querySelector('.bc-app-theme-dark'),
        layout: !!this.exampleFile.stackblitzLayout,
        dependencies: this.exampleFile.stackblitzDependencies
      })
    },
    getRouterLinkNode (path = this.$route.path) {
      return `[data-route-path="${this.makeDataRoutePathAttribute({path: path.replace(/\/$/, '')})}"]`
    },
    // a fade only where there is more to scroll, growing with the distance left (no jump at the ends); set on the
    // element, not as a reactive style, which would re-render the list on every scroll
    updateFade () {
      const scroller = this.$refs.scroller && this.$refs.scroller.$el
      if (!scroller) {
        return
      }
      const rest = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
      scroller.style.setProperty('--site-navigation-fade-top', `${Math.max(0, Math.min(scroller.scrollTop, FADE_SIZE))}px`)
      scroller.style.setProperty('--site-navigation-fade-bottom', `${Math.max(0, Math.min(rest, FADE_SIZE))}px`)
    },
    showSearchResults () {
      this.searchFocused = true
    },
    hideSearchResults () {
      this.sleep(500).then(() => {
        this.search = ''
        this.searchFocused = false
      })
    },
    makeHref (path) {
      return `${path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`
    },
    makeDataRoutePathAttribute (route) {
      return `${route.path}${this.getConfig.addTrailingSlashToUrl ? '/' : ''}`
    }
  }
}
</script>
<style>
/* the sidebar a column: the logo and the footer as tall as they are, the list takes the rest (no fixed
   heights, which tablets or a wrapped footer would overflow) */
.bc-layout-sidebar-left .bc-layout-sidebar-slot:has(.site-navigation)
{
  display: flex;
  flex-direction: column;
}

.site-navigation
{
  flex: 1 1 auto;
  min-height: 0;
}

.site-navigation .site-navigation-search-results
{
  flex: 1 1 auto;
  min-height: 0;
  mask-image: linear-gradient(180deg, transparent, #000 var(--site-navigation-fade-top, 0px), #000 calc(100% - var(--site-navigation-fade-bottom, 0px)), transparent);
}

.site-navigation .site-navigation-link
{
  color: inherit;
  text-decoration: none;
  line-height: 2em;
}

@media screen and (max-width: 880px)
{
  aside .logo,
  footer,
  .site-navigation .site-navigation-search-field
  {
    display: none;
  }

}
</style>
