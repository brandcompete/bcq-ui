<template>
  <bc-grid v-if="config && releases" :class="['page-bc-release-notes']">
    <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['mb-3']">
      <bc-dropdown :icon="$icons.history" v-model:value="shown" :label="getLang.releaseNotesShown" :items="shownOptions" :visible-items="shownOptions.length" />
    </bc-grid-col>
    <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
      <bc-timeline :items="timelineItems" :position="narrow ? 'right' : 'both'" label-width="8rem" marker-y-align="top" color="success" bar-color="success" :bar-width="2" :padding="['px-1', 'py-3']" :padding-vertical="['pt-1', 'pb-1']" :unselectable="false" :class="['mb-4']">
        <template #label="{ item }">
          <h2 :id="headingId(item.release)" tabindex="-1" :class="['text-xl', 'font-semibold', 'mb-0']" v-text="item.release.version" />
          <p :class="['text-sm', 'opacity-70', 'mb-0']" v-text="item.release.date" />
        </template>
        <template #event="{ item }">
          <p v-if="item.introHtml" :class="['text-sm', 'mb-2']" v-html="item.introHtml" />
          <ul :class="['list-none', 'pl-0', 'mb-0']">
            <li v-for="(entry, index) in item.entries" :key="index" :class="['text-sm', 'mb-2']" v-html="entry" />
          </ul>
        </template>
      </bc-timeline>
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import {
  marked
} from 'marked'

import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { linkComponentNames } from '../../helpers/changelog-links.js'
import { loadReleaseNotes, parseVersion } from '../../helpers/release-notes.js'

export default {
  name: 'PageBcReleaseNotes',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // public/data/release-notes.json, written from the changelog by bcq-cli/release-notes.cjs
      releases: null,
      // phones: the version above its notes, the label column would squeeze them
      narrow: false,
      narrowQuery: null,
      // how many versions the timeline shows (the dropdown's v-model:value; config.visibleVersions at first)
      shown: []
    }
  },
  computed: {
    shownReleases () {
      const count = parseInt(this.shown[0], 10)
      return count ? this.releases.slice(0, count) : this.releases
    },
    // steps of config.visibleVersions (5, 10, 15, ...) as far as the json goes, then all of them
    shownOptions () {
      const total = this.releases.length
      const step = this.config.visibleVersions || 5
      const counts = Array.from({ length: Math.ceil(total / step) - 1 }, (value, index) => (index + 1) * step)
      return counts.map(count => ({ value: count, label: `${count}` })).concat([{ value: total, label: this.getLang.releaseNotesAll(total) }])
    },
    // the newest release has a large marker with an icon, x.0.0 a large one, patches a hollow one on a dotted piece of the line
    timelineItems () {
      const paths = this.$router.options.routes.filter(route => route.render !== false).map(route => route.path)
      return this.shownReleases.map((release, index) => {
        const version = parseVersion(release.version)
        return {
          release,
          introHtml: release.intro ? this.toHtml(release.intro, paths) : null,
          entries: release.items.map(item => this.toHtml(item.title ? `**${item.title}**: ${item.text}` : item.text, paths)),
          label: index === 0 ? { icon: 'rocket-launch-outline' } : {},
          markerSize: index === 0 ? 'xl' : version.minor === 0 && version.patch === 0 ? 'lg' : null,
          filled: version.patch === 0,
          barStyle: version.patch === 0 ? 'solid' : 'dotted'
        }
      })
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.narrowQuery.removeEventListener('change', this.onNarrowChange)
  },
  methods: {
    init () {
      this.narrowQuery = window.matchMedia('(max-width: 576px)')
      this.narrow = this.narrowQuery.matches
      this.narrowQuery.addEventListener('change', this.onNarrowChange)
      Promise.all([
        this.getPageMeta(),
        loadReleaseNotes(this.$http, this.rnd())
      ]).then(([data, releases]) => {
        this.config = data.config
        this.releases = releases
        this.shown = [data.config.visibleVersions || 5]
        this.showLinkedRelease()
      })
    },
    // a link to one version (#release-3-20-0, e.g. from the rss feed): enough versions shown to reach it, then scrolled to
    showLinkedRelease () {
      const index = this.releases.findIndex(release => `#${this.headingId(release)}` === window.location.hash)
      if (index < 0) {
        return
      }
      const option = this.shownOptions.find(item => item.value > index)
      if (option && option.value > this.shown[0]) {
        this.shown = [option.value]
      }
      this.$nextTick(() => {
        const heading = document.getElementById(this.headingId(this.releases[index]))
        if (heading) {
          heading.scrollIntoView({ block: 'start' })
          heading.focus({ preventScroll: true })
        }
      })
    },
    // component names linked to their pages, with the trailing slash of every page url
    toHtml (markdown, paths) {
      const html = linkComponentNames(marked.parseInline(markdown), paths)
      return this.getConfig.addTrailingSlashToUrl ? html.replace(/href="(\/[^"]*[^/"])" v-link/g, 'href="$1/" v-link') : html
    },
    onNarrowChange ($event) {
      this.narrow = $event.matches
    },
    headingId (release) {
      return `release-${release.version.replace(/\W/g, '-')}`
    }
  }
}
</script>
<style>
.page-bc-release-notes .bc-timeline a
{
  text-decoration: underline;
}
</style>
