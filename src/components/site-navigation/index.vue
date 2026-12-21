<template>
  <bc-container :class="[baseCss]">
<!--    <bc-container :class="['mb-2', `${baseCss}-search-field`]">-->
<!--      <bc-text-field clearable :icon-left="$icons.search" :placeholder="getLang.search" v-model:value="search" size="sm" @focusin="showSearchResults" @focusout="hideSearchResults" />-->
<!--    </bc-container>-->
    <!-- the filter by purpose: the pages' meta.tags (src/helpers/page-tags.js); kept across visits, the current page
         always listed -->
    <bc-container :class="[`${baseCss}-filter`, tagFilter ? `${baseCss}-filtered` : null, 'mb-2']">
      <bc-dropdown
        :icon="$icons.filter"
        :label="getLang.filterByPurpose"
        :items="tagItems"
        :value="[tagFilter || 'all']"
        :visible-items="13"
        @update:value="setTagFilter($event[0])" />
      <!-- filtered: say so, so the shorter list isn't taken for everything there is -->
      <bc-container v-if="tagFilter" :class="[`${baseCss}-filter-status`, 'flex', 'align-items-center', 'justify-content-between', 'text-xs', 'mt-1']" role="status">
        <span :class="['opacity-70']">{{ filterStatus }}</span>
        <bc-btn size="xs" variant="ghost" elevation="none" color="secondary" @click="setTagFilter(null)">{{ getLang.showAllPages }}</bc-btn>
      </bc-container>
    </bc-container>
    <bc-container ref="scroller" :class="[`${baseCss}-search-results`, 'overflow-auto']" @scroll.passive="updateFade">
      <bc-container v-for="(items, category) in visibleCategories" v-if="!searchFocused" :key="category">
        <bc-container>
          <bc-heading tag="router-link" :to="`/${category}/`" :href="`/${category}/`" :class="['opacity-70', 'cursor-pointer']" :margin="['mb-2']" :padding="['pb-2']" font-size="sm">{{ getLang[category] }}</bc-heading>
          <bc-list :class="['mb-2']">
            <bc-list-item v-for="(route, index) in items.routes" :data-route-path="makeDataRoutePathAttribute(route)" :key="index" tag="router-link" :to="route.path" :href="makeHref(route.path)">
              <bc-list-item-icon>
                <bc-icon :name="route.icon" :class="['opacity-80']" />
              </bc-list-item-icon>
              <bc-list-item-content>
                <bc-list-item-content-title font-weight="normal">{{ removeForVue(route.meta.pageTitle) }}</bc-list-item-content-title>
              </bc-list-item-content>
              <!-- in every row (invisible where there is no example), like the GitHub icon: the list is a table, and a cell only
                   the current row had made the other rows (and their hover background) one cell shorter -->
              <bc-list-item-icon>
                <bc-icon :name="$icons.stackblitz" :class="[isCurrentRoute(route) && exampleCode ? ['opacity-50', 'hover:opacity-100'] : ['opacity-0', 'pointer-events-none'], 'transition-opacity', 'transition-duration-300']" :title="isCurrentRoute(route) && exampleCode ? getLang.openInStackBlitz : null" :aria-hidden="isCurrentRoute(route) && exampleCode ? null : 'true'" @click.stop.prevent="isCurrentRoute(route) && exampleCode && openExample()" />
              </bc-list-item-icon>
              <bc-list-item-icon>
                <bc-icon :name="$icons.github" :class="[isCurrentRoute(route) ? ['opacity-50', 'hover:opacity-100'] : ['opacity-0', 'pointer-events-none'], 'transition-opacity', 'transition-duration-300']" :title="getLang.viewPageOnGitHub" @click.stop.prevent="toGitHubPage($route.path)" />
              </bc-list-item-icon>
            </bc-list-item>
          </bc-list>
        </bc-container>
      </bc-container>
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
import stackBlitz from '../../helpers/stackblitz.js'

// px of the list's fade at an edge with more to scroll (as the home page marquee's, vertical)
const FADE_SIZE = 48

// localStorage key of the sidebar's filter by purpose
const TAG_FILTER_KEY = 'site-navigation-tag'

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
      categories: null,
      search: '',
      searchFocused: false,
      // the current page's runnable example (public/examples), loaded ahead so the click opens StackBlitz at once
      exampleCode: null
    }
  },
  watch: {
    // the filter by purpose changed (here or by a page's tag button): kept across visits, the current page in view
    tagFilter () {
      this.setLocalData(TAG_FILTER_KEY, this.tagFilter)
      this.$nextTick(() => {
        this.updateFade()
        this.centerCurrentRoute()
      })
    },
    exampleUri: {
      immediate: true,
      handler (uri) {
        this.exampleCode = null
        if (uri) {
          stackBlitz.preload()
          this.$http(uri).then(response => {
            if (this.exampleUri === uri) {
              this.exampleCode = response.data
            }
          })
        }
      }
    }
  },
  mounted () {
    PageStore().setTagFilter(this.storedTagFilter())
    this.init()
    // the site search (command palette) asks for the picked page's item, as a page load does
    this.$emitter.on('site-navigation:show-route', this.scrollToRoute)
    // the fades follow the list's height (window resized); new content comes through updated()
    this.resizeObserver = new ResizeObserver(() => this.updateFade())
    this.resizeObserver.observe(this.$refs.scroller.$el)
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
    // the filter by purpose: a tag of src/helpers/page-tags.js, or null for every page (in the page store, which the
    // page title's tag buttons toggle)
    tagFilter () {
      return PageStore().tagFilter
    },
    // the categories with only the pages of the chosen tag (and the current page); empty ones left out
    visibleCategories () {
      if (!this.categories) {
        return {}
      }
      const tag = this.tagFilter
      const visible = {}
      Object.entries(this.categories).forEach(([category, items]) => {
        const routes = tag ? items.routes.filter(route => (route.meta.tags || []).includes(tag) || this.isCurrentRoute(route)) : items.routes
        if (routes.length) {
          visible[category] = { ...items, routes }
        }
      })
      return visible
    },
    // '13 of 151 pages shown'
    filterStatus () {
      const all = this.categories ? Object.values(this.categories).reduce((sum, items) => sum + items.routes.length, 0) : 0
      const shown = Object.values(this.visibleCategories).reduce((sum, items) => sum + items.routes.length, 0)
      return this.getLang.pagesShown.replace('{shown}', shown).replace('{all}', all)
    },
    // the filter's items: every page, then each tag with the number of its sidebar entries
    tagItems () {
      const routes = this.categories ? Object.values(this.categories).flatMap(items => items.routes) : []
      const count = tag => routes.filter(route => (route.meta.tags || []).includes(tag)).length
      return [{ value: 'all', label: `${this.getLang.allPages} (${routes.length})` }].concat(
        Object.entries(this.getLang.tags).map(([value, label]) => ({ value, label: `${label} (${count(value)})` }))
      )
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
      const routes = this.getRoutes.filter(route => route.render)
      const categories = {}
      routes.forEach(route => {
        const category = route.category
        if (!categories[category]) {
          categories[category] = {
            label: category,
            routes: routes.filter(item => item.category === category)
          }
        }
      })
      this.categories = categories
      this.sleep(200).then(() => {
        this.scrollToRoute()
      })
    },
    // a stored tag that is no longer known shows every page
    storedTagFilter () {
      let tag = null
      try {
        tag = this.getLocalData(TAG_FILTER_KEY)
      } catch (error) {
        tag = null
      }
      return tag && this.getLang.tags[tag] ? tag : null
    },
    setTagFilter (tag) {
      PageStore().setTagFilter(tag && this.getLang.tags[tag] ? tag : null)
    },
    // the current page's item in the middle of the list, scrolling only the list (scrollIntoView would move the
    // page too, e.g. after a click on a tag button under the page title)
    centerCurrentRoute () {
      const scroller = this.$refs.scroller && this.$refs.scroller.$el
      const item = scroller && scroller.querySelector(this.getRouterLinkNode())
      if (!item) {
        return
      }
      const box = scroller.getBoundingClientRect()
      const itemBox = item.getBoundingClientRect()
      scroller.scrollTo({ top: scroller.scrollTop + itemBox.top - box.top - (scroller.clientHeight - itemBox.height) / 2, behavior: 'smooth' })
    },
    scrollToRoute (path) {
      this.scrollToElement(this.getRouterLinkNode(path), {block: 'center', container: 'all', inline: 'nearest', behavior: 'smooth'})
    },
    // the items' attribute has the trailing slash, a pushed route's path doesn't
    isCurrentRoute (route) {
      return [route.path, route.path + '/'].includes(this.$route.path)
    },
    openExample () {
      const title = this.removeForVue(this.$route.meta.pageTitle)
      stackBlitz.open({
        title: `${title} - ${this.getConfig.appName}`,
        description: this.getLang.stackBlitzDescription(title),
        code: this.exampleCode,
        dark: !!document.querySelector('.bc-app-theme-dark'),
        layout: !!this.exampleFile.stackblitzLayout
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
.site-navigation
{
  --site-navigation-filter-height: 3.5rem;
}

/* filtered: the status line under the dropdown takes room from the list */
.site-navigation:has(.site-navigation-filtered)
{
  --site-navigation-filter-height: 5.5rem;
}

.site-navigation .site-navigation-search-results
{
  height: calc(100dvh - 229px - var(--site-navigation-filter-height));
  mask-image: linear-gradient(180deg, transparent, #000 var(--site-navigation-fade-top, 0px), #000 calc(100% - var(--site-navigation-fade-bottom, 0px)), transparent);
}

@media screen and (max-width: 880px)
{
  aside .logo,
  footer,
  .site-navigation .site-navigation-search-field
  {
    display: none;
  }

  .categories
  {
    visibility: hidden;
  }

  .site-navigation .site-navigation-search-results
  {
    height: calc(100dvh - 86px - var(--site-navigation-filter-height));
  }
}
</style>
