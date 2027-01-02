<template>
  <div :class="componentCssClasses" :role="arrowKeys ? 'toolbar' : 'group'" @keydown="onKeyDown" @focusin="onFocusIn">
    <slot name="before" />
    <span v-for="(item, index) in shownItems" :key="itemKey(item, index)" :class="[`${baseCss}-item`]">
      <bc-toolbar-divider v-if="item.divider && index > 0" />
      <bc-btn
        :icon="isIconOnly(item) ? item.icon : undefined"
        :icon-left="!isIconOnly(item) ? item.icon : undefined"
        :icon-provider="iconProvider"
        :color="item.color || toolbarColor"
        :disabled="item.disabled"
        :size="size"
        variant="ghost"
        elevation="none"
        :roundness="isIconOnly(item) ? 'full' : 'md'"
        :class="[item.color ? null : 'bc-toolbar-btn']"
        :aria-label="isIconOnly(item) ? item.label : null"
        :title="item.hint || (isIconOnly(item) ? item.label : null)"
        @click="onItemClick(item)">{{ item.label }}</bc-btn>
    </span>
    <!-- the items that don't fit -->
    <template v-if="menuItems.length">
      <bc-btn
        :data-toolbar-more="id"
        :icon="iconMore"
        :icon-provider="iconProvider"
        :color="toolbarColor"
        :size="size"
        variant="ghost"
        elevation="none"
        roundness="full"
        :class="[`${baseCss}-more`, 'bc-toolbar-btn']"
        :aria-label="currentLabels.more"
        :title="currentLabels.more"
        aria-haspopup="menu"
        :aria-expanded="menuVisible ? 'true' : 'false'"
        :aria-controls="menuVisible ? menuId : null"
        @click="toggleMenu" />
      <bc-popover
        ref="popover"
        v-model:visible="menuVisible"
        trigger="manual"
        placement="bottom-end"
        :offset="6"
        :anchor="`[data-toolbar-more='${id}']`"
        :z-index="menuZIndex">
        <div :id="menuId" ref="menu" role="menu" tabindex="-1" :aria-label="currentLabels.more" :class="[`${baseCss}-menu`, 'p-1']" @keydown="onMenuKeyDown">
          <template v-for="(item, index) in menuItems" :key="itemKey(item, index)">
            <bc-divider v-if="item.divider && index > 0" :class="['my-1']" />
            <button type="button" role="menuitem" tabindex="-1" :aria-disabled="item.disabled ? 'true' : null" :class="[`${baseCss}-menu-item`, item.disabled ? 'disabled' : 'cursor-pointer', 'text-sm']" @click="onItemClick(item)" @mousemove="$event.currentTarget.focus({ preventScroll: true })">
              <span v-if="menuHasIcons" :class="[`${baseCss}-menu-icon`]"><bc-icon v-if="item.icon" :name="item.icon" :provider="iconProvider" /></span>
              <span>{{ item.label }}</span>
            </button>
          </template>
        </div>
      </bc-popover>
    </template>
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import toolbarPart from '../toolbar/mixins/toolbar-part.js'
import BcBtn from '../btn/btn.vue'
import BcDivider from '../divider/divider.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcToolbarDivider from '../toolbar-divider/toolbar-divider.vue'

const DEFAULT_LABELS = {
  more: 'More actions'
}

// the controls the arrow keys go through; fields and composite widgets keep their own keys and Tab stop
const CONTROLS = 'button, a[href], [role="button"]'
const OWN_KEYS = '[role="radiogroup"], [role="tablist"], [role="menu"], [role="listbox"], [role="grid"], [role="slider"], [role="spinbutton"]'
const FIELDS = 'input, select, textarea, [contenteditable="true"]'

// a long title keeps this share of the toolbar; the items beyond go to the menu
const TITLE_SHARE = 0.4

export default {
  name: 'BcToolbarActions',
  components: {
    BcBtn,
    BcDivider,
    BcIcon,
    BcPopover,
    BcToolbarDivider
  },
  mixins: [
    methods,
    toolbarPart
  ],
  data () {
    return {
      id: `bc-toolbar-actions-${this.uuid()}`,
      baseCss: this.componentBaseCss('toolbar-actions'),
      // how many items fit, null for all (also until they are measured)
      fitting: null,
      // the items' widths and the one of the menu button, measured with all of them shown
      widths: [],
      moreWidth: 0,
      menuVisible: false,
      resizeObserver: null,
      mutationObserver: null,
      removed: false
    }
  },
  emits: [
    'click:item'
  ],
  watch: {
    // not the items themselves: an array written in the app's template is a new one on every render
    widthKey () {
      this.measure()
    },
    size () {
      this.measure()
    },
    collapse () {
      this.measure()
    },
    'toolbar.size' () {
      this.measure()
    },
    arrowKeys () {
      this.setupArrowKeys()
    },
    menuVisible (value) {
      const menu = this.$refs.menu
      // closed from within (an item, Escape, Tab): back to the button
      if (!value && menu && menu.contains(document.activeElement)) {
        this.focusMore()
      }
    }
  },
  computed: {
    menuId () {
      return `${this.id}-menu`
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.labels }
    },
    toolbarColor () {
      return this.toolbar ? this.toolbar.currentColor : 'secondary'
    },
    shownItems () {
      return this.fitting === null ? this.items : this.items.slice(0, this.fitting)
    },
    menuItems () {
      return this.fitting === null ? [] : this.items.slice(this.fitting)
    },
    // everything the items' widths depend on
    widthKey () {
      return JSON.stringify([this.showLabels, this.items.map(item => [item.label, item.icon, item.divider, item.showLabel])])
    },
    menuHasIcons () {
      return this.menuItems.some(item => item.icon)
    },
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.xAlign}`,
        `text-${this.xAlign}`,
        this.items.length ? 'gap-1' : null,
        this.partPadding
      ]
    }
  },
  props: {
    arrowKeys: {
      type: Boolean,
      default: false
    },
    collapse: {
      type: Boolean,
      default: true
    },
    iconMore: {
      type: String,
      default: 'dots-vertical'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    menuZIndex: {
      type: Number,
      default: 1100
    },
    showLabels: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    xAlign: {
      type: String,
      default: 'right'
    }
  },
  mounted () {
    this.measure()
    this.setupArrowKeys()
    this.resizeObserver = new ResizeObserver(() => this.fit())
    this.resizeObserver.observe(this.row())
    if (this.items.length && document.fonts) {
      // the widths change when the fonts arrive
      document.fonts.ready.then(() => this.measure())
    }
  },
  beforeUnmount () {
    this.removed = true
    this.resizeObserver.disconnect()
    if (this.mutationObserver) {
      this.mutationObserver.disconnect()
    }
  },
  methods: {
    itemKey (item, index) {
      return item.value !== undefined ? item.value : index
    },
    isIconOnly (item) {
      return Boolean(item.icon) && !(item.showLabel !== undefined ? item.showLabel : this.showLabels)
    },
    onItemClick (item) {
      if (item.disabled) {
        return
      }
      this.menuVisible = false
      this.$emit('click:item', item)
    },
    // the box that gives the room: the toolbar's row, or the parent outside of a toolbar
    row () {
      return this.$el.closest('.bc-toolbar-content') || this.$el.parentElement
    },
    // shows all items to read their widths, then only those that fit; all before the browser paints
    measure () {
      if (this.removed) {
        return
      }
      this.fitting = null
      if (!this.items.length || !this.collapse) {
        return
      }
      this.$nextTick(() => {
        if (this.removed || this.fitting !== null) {
          return
        }
        const items = this.itemElements()
        this.widths = items.map(element => element.getBoundingClientRect().width)
        // an icon-only button like the menu's, so no extra one has to be drawn for it
        const button = this.$el.querySelector('.bc-btn')
        this.moreWidth = button ? button.getBoundingClientRect().height : 0
        this.fit()
      })
    },
    itemElements () {
      return Array.from(this.$el.children).filter(element => element.classList.contains(`${this.baseCss}-item`))
    },
    outerWidth (element) {
      const style = getComputedStyle(element)
      return element.getBoundingClientRect().width + (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0)
    },
    // what a neighbor in the row needs: a title its text, up to its share of the row, anything else its width
    neededWidth (element, rowWidth) {
      if (element.classList.contains('bc-toolbar-spacer') || element.getAttribute('role') === 'status') {
        return 0
      }
      const style = getComputedStyle(element)
      const padding = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
      if (element.classList.contains('bc-toolbar-title') || element.classList.contains('bc-toolbar-selected')) {
        const range = document.createRange()
        const parts = Array.from(element.querySelectorAll('.bc-toolbar-title-text, .bc-toolbar-title-sub-title'))
        const widths = (parts.length ? parts : [element]).map(part => {
          range.selectNodeContents(part)
          return range.getBoundingClientRect().width
        })
        return Math.min(Math.max(...widths) + padding + 1, rowWidth * TITLE_SHARE)
      }
      return this.outerWidth(element)
    },
    fit () {
      if (this.removed || !this.collapse || !this.items.length || this.widths.length !== this.items.length) {
        return
      }
      const row = this.row()
      const rowWidth = row.clientWidth
      // hidden (a closed tab or dialog): the observer calls again once it has a size
      if (!rowWidth) {
        return
      }
      if (!this.widths[0]) {
        this.measure()
        return
      }
      const style = getComputedStyle(this.$el)
      const gap = parseFloat(style.columnGap) || 0
      const sum = (total, width) => total + width + gap
      // the neighbors in the row, and the content of the two slots in here
      const others = Array.from(row.children).filter(element => !element.contains(this.$el)).reduce((total, element) => total + this.neededWidth(element, rowWidth), 0)
      const own = Array.from(this.$el.children)
        .filter(element => !element.classList.contains(`${this.baseCss}-item`) && !element.classList.contains(`${this.baseCss}-more`))
        .map(element => this.outerWidth(element)).reduce(sum, 0)
      const room = rowWidth - others - own - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0) + 0.5
      let fitting = null
      if (this.widths.reduce(sum, -gap) > room) {
        let used = this.moreWidth
        fitting = 0
        while (fitting < this.widths.length && used + this.widths[fitting] + gap <= room) {
          used += this.widths[fitting] + gap
          fitting++
        }
      }
      if (fitting === this.fitting) {
        return
      }
      // a button that moves to the menu takes the focus with it
      const focused = this.itemElements().findIndex(element => element.contains(document.activeElement))
      this.fitting = fitting
      if (fitting === null) {
        this.menuVisible = false
      } else if (focused >= fitting) {
        this.$nextTick(() => this.focusMore())
      }
    },
    focusMore () {
      const more = this.$el.querySelector(`[data-toolbar-more='${this.id}']`)
      if (more) {
        more.focus({ preventScroll: true })
      }
    },
    toggleMenu ($event) {
      if (this.menuVisible) {
        this.menuVisible = false
        return
      }
      // a click from the keyboard (Enter/Space) has no detail: its user goes on with the first item
      this.openMenu($event.detail === 0 ? 0 : null)
    },
    openMenu (index) {
      this.menuVisible = true
      this.focusMenu(index)
    },
    menuElements () {
      return this.$refs.menu ? Array.from(this.$refs.menu.querySelectorAll('[role="menuitem"]')) : []
    },
    // the popover's panel can't be focused until it is positioned; index null: the menu itself (a mouse click)
    focusMenu (index, attempts = 20) {
      if (!this.menuVisible || this.removed) {
        return
      }
      const popover = this.$refs.popover
      const items = this.menuElements()
      const element = index === null ? this.$refs.menu : items[index < 0 ? items.length - 1 : index]
      if (popover && popover.positioned && element) {
        element.focus({ preventScroll: true })
      }
      if ((!element || document.activeElement !== element) && attempts > 1) {
        setTimeout(() => this.focusMenu(index, attempts - 1), 30)
      }
    },
    onMenuKeyDown ($event) {
      // teleported, but Vue's events go on to the toolbar's own handler
      $event.stopPropagation()
      const items = this.menuElements()
      const current = items.indexOf(document.activeElement)
      const key = $event.key
      const next = {
        ArrowDown: (current + 1) % items.length,
        ArrowUp: (current <= 0 ? items.length : current) - 1,
        Home: 0,
        End: items.length - 1
      }[key]
      if (next !== undefined) {
        $event.preventDefault()
        items[next].focus({ preventScroll: true })
      } else if (key === 'Escape') {
        $event.preventDefault()
        this.menuVisible = false
      } else if (key === 'Tab') {
        // no preventDefault: the Tab goes on from the button
        this.focusMore()
        this.menuVisible = false
      } else if (key.length === 1 && key !== ' ' && !$event.ctrlKey && !$event.metaKey && !$event.altKey) {
        // the next item starting with the letter
        const after = items.slice(current + 1).concat(items.slice(0, current + 1))
        const match = after.find(item => item.textContent.trim().toLowerCase().startsWith(key.toLowerCase()))
        if (match) {
          match.focus({ preventScroll: true })
        }
      }
    },
    // the controls sharing one Tab stop; the slots' are the app's, so they are found in the page
    controls () {
      return Array.from(this.$el.querySelectorAll(CONTROLS)).filter(element => {
        return !element.disabled && element.getAttribute('aria-disabled') !== 'true' && !element.closest(OWN_KEYS) && !element.closest('[inert]') && element.getClientRects().length > 0
      })
    },
    setupArrowKeys () {
      if (this.mutationObserver) {
        this.mutationObserver.disconnect()
        this.mutationObserver = null
      }
      if (!this.arrowKeys) {
        this.$el.querySelectorAll('[data-toolbar-control]').forEach(element => {
          element.removeAttribute('tabindex')
          element.removeAttribute('data-toolbar-control')
        })
        return
      }
      this.syncTabStop()
      // controls that come, go or are disabled
      this.mutationObserver = new MutationObserver(() => this.syncTabStop())
      this.mutationObserver.observe(this.$el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'inert'] })
    },
    syncTabStop (target) {
      const controls = this.controls()
      const stop = target || controls.find(element => element === document.activeElement) || controls.find(element => element.dataset.toolbarControl === 'stop') || controls[0]
      controls.forEach(element => {
        element.dataset.toolbarControl = element === stop ? 'stop' : ''
        element.setAttribute('tabindex', element === stop ? '0' : '-1')
      })
    },
    onFocusIn ($event) {
      if (!this.arrowKeys) {
        return
      }
      const control = this.controls().find(element => element === $event.target)
      if (control) {
        this.syncTabStop(control)
      }
    },
    onKeyDown ($event) {
      const more = $event.target.closest(`[data-toolbar-more='${this.id}']`)
      if (more && ['ArrowDown', 'ArrowUp'].includes($event.key)) {
        $event.preventDefault()
        this.openMenu($event.key === 'ArrowDown' ? 0 : -1)
        return
      }
      if (!this.arrowKeys || $event.defaultPrevented || $event.target.matches(FIELDS) || $event.ctrlKey || $event.metaKey || $event.altKey) {
        return
      }
      const controls = this.controls()
      const current = controls.indexOf($event.target)
      if (current === -1) {
        return
      }
      const count = controls.length
      const next = {
        ArrowRight: (current + 1) % count,
        ArrowLeft: (current - 1 + count) % count,
        Home: 0,
        End: count - 1
      }[$event.key]
      if (next !== undefined) {
        $event.preventDefault()
        controls[next].focus()
      }
    }
  }
}
</script>
<style>
.bc-toolbar-actions
{
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
}

.bc-toolbar-actions.bc-toolbar-actions-left
{
  justify-content: flex-start;
}

.bc-toolbar-actions.bc-toolbar-actions-center
{
  justify-content: center;
}

.bc-toolbar-actions.bc-toolbar-actions-justify
{
  justify-content: space-between;
}

.bc-toolbar-actions .bc-toolbar-actions-item
{
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

/* teleported with the popover: no .bc-toolbar ancestor */
.bc-toolbar-actions-menu
{
  min-width: 160px;
  outline: none;
}

.bc-toolbar-actions-menu .bc-toolbar-actions-menu-item
{
  display: flex;
  align-items: center;
  gap: .5rem;
  width: 100%;
  padding: .375rem .625rem;
  border: 0;
  border-radius: .25rem;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  white-space: nowrap;
  outline: none;
}

.bc-toolbar-actions-menu .bc-toolbar-actions-menu-icon
{
  display: inline-flex;
  justify-content: center;
  width: 1.5em;
}

.bc-app .bc-toolbar-actions-menu .bc-toolbar-actions-menu-item:focus
{
  background: var(--router-link\:hover-light);
}

.bc-app.bc-app-theme-dark .bc-toolbar-actions-menu .bc-toolbar-actions-menu-item:focus
{
  background: var(--router-link\:hover-dark);
}
</style>
