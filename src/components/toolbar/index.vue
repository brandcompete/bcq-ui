<template>
  <!-- phones: a button opening the settings in a bottom sheet without a backdrop (swipe down or the close button closes it), so the demo stays in view and usable above it -->
  <bc-container v-if="compact && !sheet" :class="[baseCss, `${baseCss}-compact`, margin, 'px-2', 'pb-2']">
    <bc-btn block variant="outline" size="sm" :icon-left="$icons.configurator" aria-haspopup="dialog" :aria-expanded="sheetVisible ? 'true' : 'false'" @click="toggleSheet">{{ getLang.toolbarTitle }}</bc-btn>
    <bc-bottom-sheet v-model:visible="sheetVisible" :title="getLang.toolbarTitle" :modal="false" max-width="100%" :snap-points="['45%', '85%']" :content-padding="['px-3', 'pb-3']" :labels="{ dismiss: getLang.toolbarClose }" dismiss-button>
      <bc-container role="region" :aria-label="getLang.toolbarTitle" :class="[`${baseCss}-sheet`]">
        <slot />
      </bc-container>
    </bc-bottom-sheet>
  </bc-container>
  <!-- the demo's settings, set apart from the demo itself as a recessed panel -->
  <bc-container v-else role="region" :aria-label="getLang.toolbarTitle" :class="[baseCss, margin]">
    <template v-if="title">
      <bc-container :class="[`${baseCss}-title`, 'text-center', 'small-caps', 'font-semibold', 'lowercase', 'pb-1', 'px-1']">
        <bc-icon :name="$icons.configurator" :class="['mr-1']" />{{ getLang.toolbarTitle }}
      </bc-container>
      <bc-divider />
    </template>
    <bc-table-layout x-align="right">
      <bc-table-layout-cell :class="[padding]">
        <!-- sheet: many settings, so they open in the bottom sheet on every screen; only the pinned ones are always shown -->
        <template v-if="sheet">
          <slot name="pinned" />
          <bc-btn block variant="outline" :class="['mt-3']" size="sm" :icon-left="$icons.configurator" aria-haspopup="dialog" :aria-expanded="sheetVisible ? 'true' : 'false'" @click="toggleSheet">{{ getLang.toolbarShowAll }}</bc-btn>
          <bc-bottom-sheet v-model:visible="sheetVisible" :title="getLang.toolbarTitle" :modal="false" max-width="100%" :snap-points="['45%', '85%']" :content-padding="['px-3', 'pb-3']" :labels="{ dismiss: getLang.toolbarClose }" dismiss-button>
            <bc-container role="region" :aria-label="getLang.toolbarTitle" :class="[`${baseCss}-sheet`]">
              <slot />
            </bc-container>
          </bc-bottom-sheet>
        </template>
        <slot v-else />
        <bc-divider v-if="divider" :class="['mt-2']" />
      </bc-table-layout-cell>
    </bc-table-layout>
  </bc-container>
</template>
<script>
import computed from '@/mixins/computed.js'

// phones: the width below which the controls move into a bottom sheet
const COMPACT_QUERY = '(max-width: 576px)'

export default {
  name: 'Toolbar',
  mixins: [
    computed
  ],
  data () {
    return {
      baseCss: 'toolbar',
      // phones (COMPACT_QUERY): the settings in a bottom sheet
      compact: false,
      compactQuery: null,
      sheetVisible: false
    }
  },
  props: {
    title: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: 'right'
    },
    sheet: {
      type: Boolean,
      default: false
    },
    margin: {
      type: Array,
      default () {
        return ['mb-3']
      }
    },
    divider: {
      type: Boolean,
      default: true
    },
    padding: {
      type: Array,
      default () {
        // the controls' grid has gutter="1": its negative margins take 0.25rem of this back
        return ['px-3', 'pb-3']
      }
    }
  },
  mounted () {
    this.$emitter.on('toolbar:close', this.closeSheet)
    this.compactQuery = window.matchMedia(COMPACT_QUERY)
    this.compact = this.compactQuery.matches
    this.compactQuery.addEventListener('change', this.onCompactChange)
  },
  beforeUnmount () {
    this.$emitter.off('toolbar:close', this.closeSheet)
    this.compactQuery.removeEventListener('change', this.onCompactChange)
  },
  methods: {
    // the demo (below the toolbar) glides up under the site header, into the part of the screen the sheet leaves free;
    // the page keeps scrolling while the sheet is open
    toggleSheet () {
      const visible = !this.sheetVisible
      if (visible) {
        // pages with two toolbars: only one sheet at a time
        this.$emitter.emit('toolbar:close')
        const header = document.querySelector('.bc-layout-header')
        const top = this.$el.getBoundingClientRect().bottom - (header ? header.getBoundingClientRect().bottom : 0)
        window.scrollBy({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      }
      this.sheetVisible = visible
    },
    // App.vue sends toolbar:close when a sidebar opens, another toolbar when its sheet opens
    closeSheet () {
      this.sheetVisible = false
    },
    onCompactChange ($event) {
      this.compact = $event.matches
      if (!this.compact && !this.sheet) {
        this.sheetVisible = false
      }
    }
  }
}
</script>
<style>
/* a recessed panel (a tint over the theme background): the settings are tools, not part of the demo */
.toolbar
{
  background: linear-gradient(rgba(0, 0, 0, .035), rgba(0, 0, 0, .035)), var(--bg-theme-light);
  border-radius: 6px;
  padding-top: 6px;
}

.bc-app-theme-dark .toolbar
{
  background: linear-gradient(rgba(255, 255, 255, .045), rgba(255, 255, 255, .045)), var(--bg-theme-dark);
}

.toolbar .toolbar-title
{
  opacity: .6;
}

/* at the top of a demo card: edge to edge, a line between it and the demo, which then has the card's 0.25rem on every side */
.flat-card .bc-card-text:has(> .toolbar) > .toolbar:first-child
{
  margin: -0.25rem -0.25rem 0.25rem;
  border-radius: 0.375rem 0.375rem 0 0;
  border-bottom: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .flat-card .bc-card-text:has(> .toolbar) > .toolbar:first-child
{
  border-bottom-color: var(--border-color-dark);
}

/* the only content of its card (the demo is elsewhere, e.g. the list page): it fills the card, no gap or line below */
.flat-card .bc-card-text > .toolbar:first-child:last-child,
.bc-app-theme-dark .flat-card .bc-card-text > .toolbar:first-child:last-child
{
  margin-bottom: -0.25rem;
  border-radius: 0.375rem;
  border-bottom: 0;
}
</style>
