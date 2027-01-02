<template>
  <bc-container v-if="content" :hidden="!ready" :class="[baseCss]">
    <div ref="content">
      <template v-for="(part, index) in content" :key="index">
        <bc-code-block v-if="part.code" :code="part.code" :highlighter="highlight" :labels="{ copy: getLang.copy }" :language="part.language" :class="['mb-3']" />
        <div v-else v-html="part.html" />
      </template>
    </div>
    <!-- visible-sections: the older sections (e.g. versions of the release notes) on request -->
    <bc-btn v-if="hiddenSections" variant="outline" size="sm" block :icon-left="$icons.chevronDown" :class="['mb-3']" @click="showAllSections">{{ getLang.showOlderSections.replace('{count}', hiddenSections) }}</bc-btn>
  </bc-container>
</template>
<script>
import {
  marked
} from 'marked'

import methods from '@/mixins/methods.js'
import { linkComponentNames } from '@/helpers/changelog-links.js'
import { highlight } from '@/helpers/highlight.js'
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
      // [{ html } or { code, language }], the fenced code blocks being components
      content: null,
      // the loaded markdown, and whether every section is shown (visible-sections)
      markdown: '',
      showAll: false,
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
  computed: {
    // the markdown split before every level-2 heading: [text before the first one, ...sections]
    sections () {
      return this.markdown ? this.markdown.split(/^(?=## )/m) : []
    },
    hiddenSections () {
      const count = this.sections.filter(part => part.startsWith('## ')).length
      return this.visibleSections > 0 && !this.showAll ? Math.max(0, count - this.visibleSections) : 0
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
    // shows only the first that many level-2 sections (the release notes' versions), the others after a button; 0 for all
    visibleSections: {
      type: Number,
      default: 0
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
      this.content = null
      this.showAll = false
      if (this.isHomePageMethod(slug)) {
        slug = '/index'
      }
      const url = this.useRouter ? `/data/pages-md${this.removeTrailingSlash(slug)}.md?${this.rnd()}` : `/data/components-md/${slug}`
      this.$http({
        url
      }).then(response => {
        if (response.status === 200 && response.data) {
          this.markdown = response.data
          this.render()
          if (this.setMetaContent) {
            const metaDescription = this.getMetaDescription()
            if (metaDescription) {
              metaDescription.setAttribute('content', this.stripHtml(this.trimLineBreaks(response.data)))
            }
          }
        }
      }).catch(() => {})
    },
    // the shown sections to html: with visible-sections only the first ones until showAll
    render () {
      const markdown = this.hiddenSections ? this.shownMarkdown() : this.markdown
      const parts = this.splitCode(markdown)
      if (this.linkComponents) {
        // route metadata only (path, render), never component; hidden routes (redirects) are left out
        const paths = this.$router.options.routes.filter(route => route.render !== false).map(route => route.path)
        parts.filter(part => part.html).forEach(part => {
          part.html = linkComponentNames(part.html, paths)
        })
      }
      this.content = parts
      this.$nextTick(() => {
        this.format()
      })
    },
    // only fences at the top level; one inside a list would stay part of the list's html
    splitCode (markdown) {
      const tokens = marked.lexer(markdown)
      const parts = []
      let rest = []
      const flush = () => {
        if (rest.length) {
          // the lexer's link definitions, which belong to the whole text
          rest.links = tokens.links
          parts.push({ html: marked.parser(rest) })
          rest = []
        }
      }
      tokens.forEach(token => {
        if (token.type === 'code') {
          flush()
          parts.push({ code: token.text, language: token.lang })
        } else {
          rest.push(token)
        }
      })
      flush()
      return parts
    },
    shownMarkdown () {
      let count = 0
      return this.sections.filter(part => {
        if (!part.startsWith('## ')) {
          return true
        }
        count++
        return count <= this.visibleSections
      }).join('')
    },
    // the button: every section, the focus on the first one that was hidden (the button itself goes away)
    showAllSections () {
      const shown = this.visibleSections
      this.showAll = true
      this.render()
      this.$nextTick(() => {
        const heading = this.select('h2')[shown]
        if (heading) {
          heading.setAttribute('tabindex', '-1')
          heading.focus()
        }
      })
    },
    format () {
      if (!this.$refs.content) {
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
      this.select('h5, h6, p, ul, ol, div, span, pre, table').forEach(item => {
        item.classList.add('text-sm', 'mb-3')
        if (['OL', 'UL'].includes(item.tagName)) {
          item.classList.add(item.tagName === 'OL' ? 'list-decimal' : 'list-disc', 'list-style-position-inside')
        }
      })
      this.ready = true
    },
    highlight,
    // inside the rendered markdown only (not the button, nor the code blocks, which are components)
    select (selectors = '') {
      return this.$refs.content ? [...this.$refs.content.querySelectorAll(selectors)].filter(item => !item.closest('.bc-code-block')) : []
    }
  }
}
</script>
