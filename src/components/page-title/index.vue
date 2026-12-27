<template>
  <bc-grid :class="[baseCss, 'px-1']" v-if="page" data-anchor="top">
    <bc-grid-col :span="12" v-if="breadcrumbs.length">
      <bc-breadcrumbs x-align="right" :class="['uppercase']">
        <bc-breadcrumbs-item :to="item.to" v-for="(item, index) in breadcrumbs" :key="index" :title="item.label">{{ item.label }}</bc-breadcrumbs-item>
      </bc-breadcrumbs>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <bc-table-layout y-align="middle">
        <bc-table-layout-row>
          <bc-table-layout-cell :class="['w-full']">
            <!-- the skip link's target (the id lands on bc-heading's wrapper; the skip link focuses the h1 inside) -->
            <bc-heading id="page-heading" tabindex="-1" tag="h1" :truncate="false" v-gradient-text="{ tilt: 90, colors: getConfig.homePageGradient }" font-size="2xl" :divider="false">{{ removeForVue(page.meta.pageTitle) }} {{ isHomePage ? getConfig.version : null }}</bc-heading>
          </bc-table-layout-cell>
          <bc-table-layout-cell>
            <!-- a GitHub badge marks the icon as the link to the source; clicks on icon and badge both reach the badge's root -->
            <bc-badge
              v-if="getCurrentRoute"
              :visible="Boolean(sourceSlug)"
              :icon="$icons.github"
              color="secondary"
              placement="top-right"
              :offset="1"
              :class="[`${baseCss}-source-badge`, sourceSlug ? 'cursor-pointer' : null]"
              @click="sourceSlug ? toGitHubSource(sourceSlug) : null">
              <bc-icon
                v-gradient-text="{ tilt: 90, colors: getConfig.homePageGradient }"
                v-bind="sourceSlug ? sourceLinkAttributes : {}"
                :name="getCurrentRoute.icon"
                :size="3"
                @keydown.enter="sourceSlug ? toGitHubSource(sourceSlug) : null" />
            </bc-badge>
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
      <!-- the page's purpose tags: each shows its pages in the sidebar (the filter there) -->
      <bc-container v-if="pageTags.length" role="group" :aria-label="getLang.tagsOfPage" :class="[`${baseCss}-tags`, 'flex', 'flex-wrap', 'mt-2']">
        <bc-btn
          v-for="tag in pageTags"
          :key="tag.value"
          size="xs"
          :variant="tag.active ? 'solid' : 'outline'"
          elevation="none"
          color="secondary"
          :icon-left="$icons.filter"
          :title="tag.title"
          :aria-pressed="tag.active ? 'true' : 'false'"
          @click="toggleTag(tag.value)">
          {{ tag.label }}
        </bc-btn>
      </bc-container>
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import { PageStore } from '../../stores/page.js'

// the categories whose pages document one component or directive
const SOURCE_CATEGORIES = [
  'content',
  'directives',
  'forms',
  'ui'
]

// the API pages' source files
const API_SOURCES = {
  'date-and-time-helpers': 'src/bcq-ui/utils/dates.js',
  'event-bus': 'src/bcq-ui/utils/emitter.js',
  'global-defaults': 'src/bcq-ui/utils/defaults.js',
  'messages-and-dialogs': 'src/bcq-ui/utils/api.js',
  'theme-builder': 'src/bcq-ui/utils/theme.js'
}

export default {
  name: 'PageTitle',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'page-title',
      breadcrumbs: []
    }
  },
  watch: {
    page () {
      this.setDocumentMeta(this.page.meta)
      this.setBreadcrumbs()
    }
  },
  computed: {
    // the component or directive the page documents, e.g. 'text-field'; null for pages without one of their own
    // (getting started, sitemap, home, category pages, and style pages such as colors or typography)
    sourceSlug () {
      const [, category, slug] = this.getCurrentPath.split('/')
      if (category === 'api') {
        return API_SOURCES[slug] ? slug : null
      }
      if (!slug || !SOURCE_CATEGORIES.includes(category)) {
        return null
      }
      const context = this.$.appContext
      if (category === 'directives') {
        return context.directives[slug] ? slug : null
      }
      const name = `Bc${slug.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('')}`
      return context.components[name] ? slug : null
    },
    // the page's meta.tags with their names (src/helpers/page-tags.js), unknown ones left out; active: the sidebar
    // shows only that tag's pages (a click shows them all again)
    pageTags () {
      const tags = (this.page && this.page.meta && this.page.meta.tags) || []
      const filter = PageStore().tagFilter
      return tags.filter(tag => this.getLang.tags[tag]).map(tag => ({
        value: tag,
        label: this.getLang.tags[tag],
        active: tag === filter,
        title: tag === filter ? this.getLang.showAllPagesInSidebar : this.getLang.showTagInSidebar.replace('{tag}', this.getLang.tags[tag])
      }))
    },
    sourceLinkAttributes () {
      return {
        role: 'link',
        tabindex: 0,
        title: this.getLang.viewSourceOnGitHub,
        'aria-label': this.getLang.viewSourceOnGitHub
      }
    }
  },
  props: {
    page: {
      type: Object
    }
  },
  methods: {
    // the sidebar's filter: this tag, or every page again when it is already on
    toggleTag (tag) {
      const store = PageStore()
      store.setTagFilter(store.tagFilter === tag ? null : tag)
    },
    // opens the library source on GitHub: a component's folder (src/bcq-ui/components/<slug>, with its index.js, local
    // mixins and helpers) or, on a directive page, the directive's file (src/bcq-ui/directives/<slug>.js; the directives
    // share one folder; tooltip is both, so the page's category decides) or an API page's file (API_SOURCES)
    toGitHubSource (slug, branch = 'main') {
      const category = this.getCurrentPath.split('/')[1]
      const path = category === 'api'
        ? `blob/${branch}/${API_SOURCES[slug]}`
        : category === 'directives' ? `blob/${branch}/src/bcq-ui/directives/${slug}.js` : `tree/${branch}/src/bcq-ui/components/${slug}`
      window.open(`${this.getConfig.repository.url.replace('.git', '')}/${path}`, '_blank', 'noopener')
    },
    setBreadcrumbs () {
      // without the trailing slash of a first load, which would add an empty last part
      const parts = this.getCurrentPath.split('/')
      const breadcrumbs = []
      const lang = this.getLang
      if (this.$route.path === '/') {
        return this.breadcrumbs = []
      }
      parts.forEach((part, index) => {
        breadcrumbs.push({
          to: index === 0 ? '/' : index === 1 ? '/' + part : '/' + parts[index - 1] + '/' + part,
          label: part === '' ? lang.home : lang[part] || part.replace(/-/g, ' ')
        })
      })
      this.breadcrumbs = breadcrumbs
    }
  }
}
</script>
<style>
/* the badge's value ignores the pointer by default: here it is part of the link */
.page-title .page-title-source-badge .bc-badge-value
{
  pointer-events: auto;
}

.page-title .page-title-tags
{
  gap: 0.5rem;
}

/* the last breadcrumb is the current page */
.page-title .bc-breadcrumbs li:last-of-type
{
  pointer-events: none;
  opacity: .5;
}

.page-title .bc-breadcrumbs li:last-of-type .bc-breadcrumbs-item-divider
{
  display: none;
}

@media (max-width: 575.98px) {
  .page-title .bc-breadcrumbs
  {
    display: none;
  }
}
</style>
