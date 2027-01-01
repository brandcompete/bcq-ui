<template>
  <nav ref="root" :aria-label="label || currentLabels.navigation" :class="componentCssClasses">
    <!-- the nav already has this name -->
    <div v-if="label" aria-hidden="true" :class="[`${baseCss}-label`, 'font-semibold', 'mb-2']">{{ label }}</div>
    <ul v-if="entries.length" ref="list" :class="[`${baseCss}-list`]">
      <li v-for="entry in entries" :key="entry.id">
        <a
          :href="`#${entry.id}`"
          :aria-current="entry.id === current ? 'location' : null"
          :class="[`${baseCss}-link`, entry.id === current ? `${baseCss}-link-active` : null]"
          :style="{ '--bc-scrollspy-depth': entry.depth }"
          @click="onClick($event, entry.id)">
          <slot name="item" :item="entry.item" :active="entry.id === current" :depth="entry.depth">{{ entry.label }}</slot>
        </a>
      </li>
      <!-- glides to the current link -->
      <li v-if="indicator" role="presentation" aria-hidden="true" :class="[`${baseCss}-indicator`, makeUiColorVariant(color, 'solid')]" :style="indicator" />
    </ul>
  </nav>
</template>
<script>
import methods from '../../mixins/methods'

const DEFAULT_LABELS = {
  navigation: 'On this page'
}

// px: a section counts as reached a little before its top is at the line
const TOLERANCE = 16
// ms without a scroll event: a scroll started by a click is over
const SETTLED = 150

// nested items ({ id, label, children }) as one list with depths
const flatten = (items, depth = 0) => items.flatMap(item => [
  { id: item.id, label: item.label, depth, item },
  ...flatten(item.children || [], depth + 1)
])
const slugify = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '')

export default {
  name: 'BcScrollspy',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('scrollspy'),
      // the headings of the content, without items
      found: [],
      // id of the section being read, null above the first one
      current: null,
      // style of the bar beside the current link, null without one
      indicator: null
    }
  },
  emits: [
    'update:active'
  ],
  watch: {
    active (value) {
      if (value && value !== this.current) {
        this.scrollTo(value)
      }
    },
    content () {
      this.bind()
    },
    headings () {
      this.refresh()
    },
    items () {
      this.bind()
    },
    offset () {
      this.scheduleMeasure()
    },
    scrollTarget () {
      this.bind()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeFontSize(this.size)
      ]
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    entries () {
      return this.items ? flatten(this.items) : this.found
    }
  },
  props: {
    // v-model, id of the current section; setting it scrolls there
    active: {
      type: String
    },
    color: {
      type: String,
      default: 'primary'
    },
    // where the headings are looked for (selector or element); none: the scroll-target, or the page
    content: {
      type: [String, Object]
    },
    // a click also puts the section's id in the address
    hash: {
      type: Boolean,
      default: false
    },
    headings: {
      type: String,
      default: 'h2, h3'
    },
    // [{ id, label, children }], instead of the headings
    items: {
      type: Array
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // px covered at the top, e.g. by a sticky header
    offset: {
      type: Number,
      default: 0
    },
    // the scroll container (selector or element); none: the window
    scrollTarget: {
      type: [String, Object]
    },
    size: {
      type: String,
      default: 'sm'
    },
    smooth: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    // not reactive: listeners, the pending frame and the section a click is scrolling to
    this.frame = null
    this.scrollElement = null
    this.target = null
    this.settleTimer = null
    this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure())
    this.mutationObserver = new MutationObserver(() => this.refresh())
    window.addEventListener('resize', this.scheduleMeasure, { passive: true })
    this.bind()
  },
  // links that came, went or wrapped move the bar
  updated () {
    this.placeIndicator()
  },
  beforeUnmount () {
    this.unbind()
    window.removeEventListener('resize', this.scheduleMeasure)
    cancelAnimationFrame(this.frame)
    clearTimeout(this.settleTimer)
  },
  methods: {
    resolve (target) {
      if (!target) {
        return null
      }
      if (typeof target === 'string') {
        return document.querySelector(target)
      }
      return target.$el || target
    },
    contentElement () {
      return this.resolve(this.content) || this.resolve(this.scrollTarget) || document.body
    },
    bind () {
      this.unbind()
      const container = this.resolve(this.scrollTarget)
      this.scrollElement = container || window
      this.scrollElement.addEventListener('scroll', this.onScroll, { passive: true })
      // the visitor takes over from a scroll started by a click
      this.scrollElement.addEventListener('wheel', this.release, { passive: true })
      this.scrollElement.addEventListener('touchmove', this.release, { passive: true })
      const content = this.contentElement()
      this.resizeObserver.observe(content)
      this.resizeObserver.observe(this.$refs.root)
      if (!this.items) {
        // content that is loaded or changed later
        this.mutationObserver.observe(content, { childList: true, subtree: true, characterData: true })
      }
      this.refresh()
    },
    unbind () {
      if (this.scrollElement) {
        this.scrollElement.removeEventListener('scroll', this.onScroll)
        this.scrollElement.removeEventListener('wheel', this.release)
        this.scrollElement.removeEventListener('touchmove', this.release)
        this.scrollElement = null
      }
      this.resizeObserver.disconnect()
      this.mutationObserver.disconnect()
    },
    // the headings as entries; the ones without an id get one from their text
    collect () {
      const root = this.$refs.root
      const elements = Array.from(this.contentElement().querySelectorAll(this.headings)).filter(element => !root.contains(element) && element.textContent.trim())
      const level = element => parseInt(element.getAttribute('aria-level') || element.tagName.slice(1), 10) || 1
      const top = Math.min(...elements.map(level))
      return elements.map(element => {
        const label = element.textContent.trim().replace(/\s+/g, ' ')
        if (!element.id) {
          const slug = slugify(label) || 'section'
          let id = slug
          let count = 1
          while (document.getElementById(id)) {
            count += 1
            id = `${slug}-${count}`
          }
          element.id = id
        }
        const depth = level(element) - top
        return { id: element.id, label, depth, item: { id: element.id, label } }
      })
    },
    onScroll () {
      if (this.target) {
        this.settle()
      }
      this.scheduleMeasure()
    },
    // a clicked section stays the current one until the next scroll, also when the page ends before it gets to the top
    settle () {
      clearTimeout(this.settleTimer)
      this.settleTimer = setTimeout(() => {
        this.settled = true
      }, SETTLED)
      if (this.settled) {
        this.release()
      }
    },
    release () {
      clearTimeout(this.settleTimer)
      this.target = null
    },
    // once per frame, however often scroll events come
    scheduleMeasure () {
      if (!this.frame) {
        this.frame = requestAnimationFrame(() => {
          this.frame = null
          this.measure()
        })
      }
    },
    // top edge and sizes of what is scrolled
    view () {
      const container = this.scrollElement === window ? null : this.scrollElement
      const element = container || document.scrollingElement || document.documentElement
      return {
        top: container ? container.getBoundingClientRect().top + container.clientTop : 0,
        scrolled: element.scrollTop,
        distance: element.scrollHeight - element.clientHeight
      }
    },
    measure () {
      if (!this.scrollElement) {
        return
      }
      this.placeIndicator()
      if (this.target) {
        return
      }
      const { top, scrolled, distance } = this.view()
      // without hidden ones, e.g. in a closed tab
      const sections = this.entries
        .map(({ id }) => ({ id, element: document.getElementById(id) }))
        .filter(({ element }) => element && element.getClientRects().length)
      const line = top + this.offset + TOLERANCE
      const reached = sections.filter(({ element }) => element.getBoundingClientRect().top <= line)
      // the last sections can be too short to ever get to the top
      const atEnd = distance > 0 && scrolled >= distance - 2
      const section = atEnd ? sections[sections.length - 1] : reached[reached.length - 1]
      this.setCurrent(section ? section.id : null)
    },
    setCurrent (id) {
      if (id !== this.current) {
        this.current = id
        this.$emit('update:active', id)
        this.$nextTick(this.revealCurrent)
      }
    },
    currentLink () {
      return this.$refs.root ? this.$refs.root.querySelector('[aria-current]') : null
    },
    placeIndicator () {
      const link = this.currentLink()
      const next = link ? { height: `${link.offsetHeight}px`, transform: `translateY(${link.offsetTop}px)` } : null
      // unchanged styles must not render again: updated() calls this
      if (JSON.stringify(next) !== JSON.stringify(this.indicator)) {
        this.indicator = next
      }
    },
    // in a list with its own scrollbar; not scrollIntoView, which would scroll the page too
    revealCurrent () {
      const root = this.$refs.root
      const link = this.currentLink()
      if (!link || root.scrollHeight <= root.clientHeight) {
        return
      }
      const box = root.getBoundingClientRect()
      const { top, bottom } = link.getBoundingClientRect()
      if (top < box.top) {
        root.scrollTop -= box.top - top
      } else if (bottom > box.bottom) {
        root.scrollTop += bottom - box.bottom
      }
    },
    onClick ($event, id) {
      // new tab, new window, download
      if ($event.button || $event.metaKey || $event.ctrlKey || $event.shiftKey || $event.altKey || !document.getElementById(id)) {
        return
      }
      $event.preventDefault()
      this.scrollTo(id)
      if (this.hash) {
        // the state belongs to the app's router
        window.history.replaceState(window.history.state, '', `#${encodeURIComponent(id)}`)
      }
      // as with a normal link, the keyboard and screen readers go on from the section
      const section = document.getElementById(id)
      if (!section.hasAttribute('tabindex')) {
        section.setAttribute('tabindex', '-1')
        section.addEventListener('blur', () => section.removeAttribute('tabindex'), { once: true })
      }
      section.focus({ preventScroll: true })
    },
    // public
    // looks for the headings again and measures; only needed for changes the component can't see
    refresh () {
      if (!this.items) {
        const found = this.collect()
        if (JSON.stringify(found) !== JSON.stringify(this.found)) {
          this.found = found
        }
      }
      this.scheduleMeasure()
    },
    scrollTo (id) {
      const section = document.getElementById(id)
      if (!section || !this.scrollElement) {
        return
      }
      const { top, scrolled } = this.view()
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      this.target = id
      this.settled = false
      this.setCurrent(id)
      this.settle()
      this.scrollElement.scrollTo({
        top: scrolled + section.getBoundingClientRect().top - top - this.offset,
        behavior: this.smooth && !reduced ? 'smooth' : 'instant'
      })
    }
  }
}
</script>
<style>
.bc-scrollspy .bc-scrollspy-list
{
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-scrollspy .bc-scrollspy-list
{
  border-left-color: var(--border-color-dark);
}

.bc-scrollspy .bc-scrollspy-link
{
  display: block;
  padding: 0.25rem 0.5rem 0.25rem calc(0.75rem + var(--bc-scrollspy-depth, 0) * 0.75rem);
  color: inherit;
  font-weight: inherit;
  text-decoration: none;
  overflow-wrap: anywhere;
  opacity: .7;
  transition: opacity .2s ease-in-out;
}

.bc-scrollspy .bc-scrollspy-link:hover,
.bc-scrollspy .bc-scrollspy-link:focus-visible,
.bc-scrollspy .bc-scrollspy-link-active
{
  opacity: 1;
}

.bc-scrollspy .bc-scrollspy-link:focus-visible
{
  outline: none;
  border-radius: 4px;
  box-shadow: inset 0 0 0 2px var(--text-theme-light, currentColor);
}

.bc-app-theme-dark .bc-scrollspy .bc-scrollspy-link:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-dark, currentColor);
}

.bc-scrollspy .bc-scrollspy-indicator
{
  position: absolute;
  top: 0;
  left: -2px;
  width: 3px;
  border-radius: 3px;
  pointer-events: none;
  transition: transform .2s ease-in-out, height .2s ease-in-out;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-scrollspy .bc-scrollspy-link,
  .bc-scrollspy .bc-scrollspy-indicator
  {
    transition: none;
  }
}
</style>
