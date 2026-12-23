<template>
  <bc-container v-if="content" :hidden="!ready" :class="[baseCss]" v-html="content" />
</template>
<script>
import {
  marked
} from 'marked'

import methods from '@/mixins/methods.js'
import { linkComponentNames } from '@/helpers/changelog-links.js'
import { highlightCodeBlocks } from '@/helpers/highlight.js'
import computed from '@/mixins/computed.js'

export default {
  name: 'SectionMd',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'section-md',
      content: null,
      ready: false,
      routerReady: false
    }
  },
  watch: {
    '$route.path' () {
      // later navigations; the first file loads in init()
      if (this.routerReady) {
        this.getMdFile()
      }
    }
  },
  props: {
    // links bc-*/v-* names to their docs pages (the release notes)
    linkComponents: {
      type: Boolean,
      default: false
    },
    slug: {
      type: String
    },
    useRouter: {
      type: Boolean,
      default: true
    },
    setMetaContent: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    if (this.useRouter) {
      this.init()
    } else {
      this.getMdFile()
    }
  },
  methods: {
    // once the first navigation is done: mounted on an inner page coming from the home page, the route has already
    // changed and the watcher never fires; on a first visit the route is still the start location until then
    init () {
      this.$router.isReady().then(() => {
        this.routerReady = true
        this.getMdFile()
      })
    },
    isHomePageMethod (slug) {
      return slug === '/'
    },
    getMdFile () {
      let slug = this.slug || this.$route.path
      if (['/getting-started/quick-start'].includes(slug)) {
        slug = '/getting-started'
      }
      this.content = ''
      if (this.isHomePageMethod(slug)) {
        slug = '/index'
      }
      const url = this.useRouter ? `/data/pages-md${this.removeTrailingSlash(slug)}.md?${this.rnd()}` : `/data/components-md/${slug}`
      this.$http({
        url
      }).then(response => {
        if (response.status === 200 && response.data) {
          const html = highlightCodeBlocks(marked(response.data))
          // route metadata only (path, render), never component; hidden routes (redirects) are left out
          this.content = this.linkComponents ? linkComponentNames(html, this.$router.options.routes.filter(route => route.render !== false).map(route => route.path)) : html
          if (this.setMetaContent) {
            const metaDescription = this.getMetaDescription()
            if (metaDescription) {
              metaDescription.setAttribute('content', this.stripHtml(this.trimLineBreaks(response.data)))
            }
          }
          this.$nextTick(() => {
            this.format()
          })
        }
      }).catch(() => {})
    },
    format () {
      if (!this.$el.querySelectorAll) {
        return
      }
      this.select('h1').forEach(item => {
        item.classList.add('text-3xl', 'mb-3')
      })
      this.select('a').forEach(item => {
        item.classList.add('underline')
        const href = item.getAttribute('href')
        if (this.getConfig.addTrailingSlashToUrl && !this.hasTrailingSlash(href) && item.hasAttribute('v-link')) {
          item.setAttribute('href', `${href}/`)
        }
      })
      this.select('h2').forEach(item => {
        item.classList.add('text-xl', 'mb-3')
        // changelog headings: "[3.1.2] - 2026-11-26" -> "3.1.2 - 2026-11-26"
        const versionHeading = item.textContent.trim().match(/^\[(\d+\.\d+\.\d+[\w.-]*)\](\s*-\s*\d{4}-\d{2}-\d{2})$/)
        if (versionHeading) {
          item.textContent = `${versionHeading[1]}${versionHeading[2]}`
        }
      })
      this.select('h3').forEach(item => {
        item.classList.add('text-lg', 'mb-2')
      })
      this.select('hr').forEach(item => {
        item.classList.add('bc-divider', 'my-1')
      })
      this.select('h4').forEach(item => {
        item.classList.add('text-base', 'mb-3')
      })
      // not the highlight.js spans inside code blocks
      this.select('h5, h6, p, ul, ol, div, span, pre, table').filter(item => !item.closest('pre code')).forEach(item => {
        item.classList.add('text-sm', 'mb-3')
        if (['OL', 'UL'].includes(item.tagName)) {
          item.classList.add(item.tagName === 'OL' ? 'list-decimal' : 'list-disc', 'list-style-position-inside')
        }
      })
      this.ready = true
    },
    select (selectors = '') {
      return [...this.$el.querySelectorAll(selectors)]
    }
  }
}
</script>
