<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <bc-card :class="['overflow-hidden']" elevation="none">
        <bc-card-text :padding="[]" overflow="hidden" font-size="sm">
          <bc-table-layout :class="['text-center', 'text-white']" equal-cells>
            <bc-table-layout-row>
              <bc-table-layout-cell y-align="middle" v-bind="slotTrigger('sidebar-left')" @click="highlight('sidebar-left', $event)" @keydown.enter.space.prevent="highlight('sidebar-left', $event)" :class="['w-3', config.padding, makeBgColor(config.slots['sidebar-left'], 700), 'layout-demo-slot']">
                <slot-info>sidebar-left</slot-info>
                <bc-divider :class="['my-1', 'opacity-50']" />
                <slot-info>sidebar-left-controls</slot-info>
              </bc-table-layout-cell>
              <bc-table-layout-cell>
                <bc-table-layout v-aspect-ratio="16/9">
                  <bc-table-layout-row>
                    <bc-table-layout-cell v-bind="slotTrigger('header')" @click="highlight('header', $event)" @keydown.enter.space.prevent="highlight('header', $event)" :class="[config.padding, makeBgColor(config.slots['header']), 'layout-demo-slot']">
                      <slot-info>header</slot-info>
                    </bc-table-layout-cell>
                  </bc-table-layout-row>
                  <bc-table-layout-row>
                    <bc-table-layout-cell y-align="middle" v-bind="slotTrigger('main')" @click="highlight('main', $event)" @keydown.enter.space.prevent="highlight('main', $event)" :class="['h-full', config.padding, makeBgColor(config.slots['main'], 700), 'layout-demo-slot']">
                      <slot-info>main</slot-info>
                    </bc-table-layout-cell>
                  </bc-table-layout-row>
                  <bc-table-layout-row>
                    <bc-table-layout-cell v-bind="slotTrigger('footer')" @click="highlight('footer', $event)" @keydown.enter.space.prevent="highlight('footer', $event)" :class="[config.padding, makeBgColor(config.slots['footer']), 'layout-demo-slot']">
                      <slot-info>footer</slot-info>
                    </bc-table-layout-cell>
                  </bc-table-layout-row>
                </bc-table-layout>
              </bc-table-layout-cell>
              <bc-table-layout-cell y-align="middle" v-bind="slotTrigger('sidebar-right')" @click="highlight('sidebar-right', $event)" @keydown.enter.space.prevent="highlight('sidebar-right', $event)" :class="['w-3', config.padding, makeBgColor(config.slots['sidebar-right'], 700), 'layout-demo-slot']">
                <slot-info>sidebar-right</slot-info>
                <bc-divider :class="['my-1', 'opacity-50']" />
                <slot-info>sidebar-right-controls</slot-info>
              </bc-table-layout-cell>
            </bc-table-layout-row>
          </bc-table-layout>
        </bc-card-text>
      </bc-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
    <!-- the highlighted region of the site's own bc-layout; teleported, because the fixed header and sidebars are above the main area -->
    <teleport to=".bc-app">
      <div v-if="highlighted" :key="highlighted.key" :class="['layout-demo-highlight', 'fixed', 'pointer-events-none']" :style="highlighted.style" />
    </teleport>
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import SlotInfo from '../../components/slot-info/index.vue'

export default {
  name: 'PageBcLayout',
  components: {
    SlotInfo
  },
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // { key, style }: the overlay over the highlighted region
      highlighted: null,
      highlightTimeout: null,
      // 'left' | 'right': a collapsed sidebar this page opened to highlight it, collapsed again afterwards
      openedSidebar: null
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearTimeout(this.highlightTimeout)
    this.collapseOpenedSidebar()
  },
  methods: {
    slotTrigger (slot) {
      const label = this.getLang.highlightLayoutSlot(slot)
      return {
        role: 'button',
        tabindex: 0,
        title: label,
        'aria-label': label
      }
    },
    // whether the site's sidebar on that side is expanded, read from its toggle button
    isSidebarExpanded (side) {
      const sidebar = document.querySelector(`.bc-layout-sidebar-${side}`)
      const toggle = sidebar ? document.querySelector(`[aria-controls="${sidebar.id}"]`) : null
      return !toggle || toggle.getAttribute('aria-expanded') === 'true'
    },
    setSidebar (side, expanded) {
      this.$emitter.emit('layout:sidebar', { side, expanded })
    },
    collapseOpenedSidebar () {
      if (this.openedSidebar) {
        this.setSidebar(this.openedSidebar, false)
        this.openedSidebar = null
      }
    },
    // a collapsed sidebar is opened first (only then); the highlight is shown once the sidebars have stopped moving
    highlight (slot, $event) {
      const side = slot.startsWith('sidebar-') ? slot.replace('sidebar-', '') : null
      const color = getComputedStyle($event.currentTarget).backgroundColor
      let moving = false
      clearTimeout(this.highlightTimeout)
      this.highlighted = null
      if (this.openedSidebar && this.openedSidebar !== side) {
        this.collapseOpenedSidebar()
        moving = true
      }
      if (side && !this.isSidebarExpanded(side)) {
        this.openedSidebar = side
        this.setSidebar(side, true)
        moving = true
      }
      if (!moving) {
        this.showHighlight(slot, color)
        return
      }
      const sidebar = document.querySelector('.bc-layout-sidebar')
      const duration = sidebar ? parseFloat(getComputedStyle(sidebar).transitionDuration) * 1000 || 0 : 0
      this.highlightTimeout = setTimeout(() => this.showHighlight(slot, color), duration + 50)
    },
    // covers the site's own region of that slot with the color of the clicked demo cell
    showHighlight (slot, color) {
      const element = document.querySelector(`.bc-layout-${slot}`)
      if (!element) {
        return
      }
      const rect = element.getBoundingClientRect()
      let top = Math.max(rect.top, 0)
      let bottom = Math.min(rect.bottom, window.innerHeight)
      // the main area scrolls under the fixed header and footer: only its visible part
      if (slot === 'main') {
        const header = document.querySelector('.bc-layout-header')
        const footer = document.querySelector('.bc-layout-footer')
        top = Math.max(top, header ? header.getBoundingClientRect().bottom : 0)
        bottom = Math.min(bottom, footer ? footer.getBoundingClientRect().top : bottom)
      }
      const left = Math.max(rect.left, 0)
      const right = Math.min(rect.right, window.innerWidth)
      if (right <= left || bottom <= top) {
        this.collapseOpenedSidebar()
        return
      }
      this.highlighted = {
        key: Date.now(),
        style: {
          top: `${top}px`,
          left: `${left}px`,
          width: `${right - left}px`,
          height: `${bottom - top}px`,
          '--layout-demo-highlight-color': color
        }
      }
      this.highlightTimeout = setTimeout(() => {
        this.highlighted = null
        this.collapseOpenedSidebar()
      }, 1600)
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
.layout-demo-slot
{
  cursor: pointer;
  transition: filter .2s;
}

.layout-demo-slot:hover,
.layout-demo-slot:focus-visible
{
  filter: brightness(1.15);
}

.layout-demo-slot:focus-visible
{
  outline: 2px solid white;
  outline-offset: -4px;
}

.layout-demo-highlight
{
  z-index: 3000;
  box-sizing: border-box;
  border: 3px solid var(--layout-demo-highlight-color);
  background: color-mix(in srgb, var(--layout-demo-highlight-color) 35%, transparent);
  animation: layout-demo-highlight 1.6s ease-in-out forwards;
}

@keyframes layout-demo-highlight
{
  0%
  {
    opacity: 0;
  }

  15%,
  70%
  {
    opacity: 1;
  }

  100%
  {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .layout-demo-highlight
  {
    animation: none;
  }
}
</style>
