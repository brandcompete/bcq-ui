<template>
  <bc-container :display="block ? 'block' : 'inline-block'" :inert="inert" :class="componentCssClasses" :style="componentStyles">
    <!-- the shadow and the rounding are on this wrapper, so the shadow follows the buttons' shape -->
    <bc-container :data-split-btn="id" :class="innerWrapperCssClasses">
      <bc-table-layout>
        <bc-table-layout-row>
          <bc-table-layout-cell :class="[`${baseCss}-btn-cell`]">
            <bc-btn @click="onClick()" :icon-left="headerIcon" :color="color" :font-weight="fontWeight" :size="size" :uppercase="uppercase" :variant="variant" elevation="none" roundness="none" block :class="btnCssClasses">{{ label }}</bc-btn>
          </bc-table-layout-cell>
          <bc-table-layout-cell :class="[`${baseCss}-split-cell`]">
            <bc-btn @click.prevent.stop="toggle" @keydown="onToggleKeyDown" :aria-label="toggleLabel" aria-haspopup="menu" :aria-expanded="expanded ? 'true' : 'false'" :aria-controls="items.length ? menuId : null" :color="color" :size="size" :variant="variant" elevation="none" roundness="none" block :class="splitCssClasses" :icon-provider="iconsProvider" :icon="expanded ? iconCollapse : iconExpand" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
      <!-- the items: a popover under the buttons (teleported, so no container clips them; it flips above when there is no room) -->
      <bc-popover
        v-if="items.length"
        ref="popover"
        trigger="manual"
        placement="bottom-end"
        match-anchor-width
        :offset="4"
        :visible="expanded"
        :anchor="`[data-split-btn='${id}']`"
        :width="itemsDropdownWidth || anchorWidth"
        :z-index="itemsZIndex"
        :elevation="elevation"
        :disabled="disabled || inert"
        :class="[`${baseCss}-dropdown`]"
        @update:visible="expanded = $event">
        <bc-card-text :padding="[]" x-align="left">
          <!-- a menu: the focus moves into it (the WAI-ARIA menu button pattern) -->
          <bc-list ref="menu" :id="menuId" role="menu" tabindex="-1" :aria-label="toggleLabel" divider hoverable :class="[`${baseCss}-menu`, 'outline-none']" @keydown="onMenuKeyDown">
            <bc-list-item
              v-for="(item, index) in items"
              :key="index"
              :id="itemId(index)"
              role="menuitem"
              tabindex="-1"
              :aria-disabled="isItemDisabled(item) ? 'true' : null"
              :disabled="item.disabled"
              :inert="item.inert"
              :class="[`${baseCss}-item`, 'outline-none', disabled || inert ? null : 'cursor-pointer']"
              @click="onClick(item.value)"
              @mousemove="onItemHover(index)">
              <bc-list-item-icon v-if="ifItemIcons('iconLeft')">
                <bc-icon :provider="iconsProvider" :name="item.iconLeft || 'home'" :class="[!item.iconLeft ? 'invisible' : null]" />
              </bc-list-item-icon>
              <bc-list-item-content>
                <bc-list-item-content-title v-if="item.title">{{ item.title }}</bc-list-item-content-title>
                <bc-list-item-content-sub-title v-if="item.subTitle">{{ item.subTitle }}</bc-list-item-content-sub-title>
              </bc-list-item-content>
              <bc-list-item-icon v-if="ifItemIcons('iconRight')">
                <bc-icon :provider="iconsProvider" :name="item.iconRight || 'home'" :class="[!item.iconRight ? 'invisible' : null]" />
              </bc-list-item-icon>
            </bc-list-item>
          </bc-list>
        </bc-card-text>
      </bc-popover>
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCardText from '../card-text/card-text.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcList from '../list/list.vue'
import BcListItem from '../list-item/list-item.vue'
import BcListItemContent from '../list-item-content/list-item-content.vue'
import BcListItemContentSubTitle from '../list-item-content-sub-title/list-item-content-sub-title.vue'
import BcListItemContentTitle from '../list-item-content-title/list-item-content-title.vue'
import BcListItemIcon from '../list-item-icon/list-item-icon.vue'
import BcPopover from '../popover/popover.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcSplitBtn',
  components: {
    BcBtn,
    BcCardText,
    BcContainer,
    BcIcon,
    BcList,
    BcListItem,
    BcListItemContent,
    BcListItemContentSubTitle,
    BcListItemContentTitle,
    BcListItemIcon,
    BcPopover,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-split-btn-${this.uuid()}`,
      expanded: false,
      // the buttons' width, measured on opening: the default width of the items (their content would widen the panel)
      anchorWidth: null,
      hideEvent: 'bc-split-btn:hide',
      // type-ahead: the letters typed in the last 500 ms
      typed: '',
      typedTimeout: null,
      // increased by every focusItem() call
      focusRequest: 0,
      baseCss: this.componentBaseCss('split-btn')
    }
  },
  watch: {
    expanded (value) {
      if (value) {
        return
      }
      // closed while the focus was in the menu (an item picked, Escape, Tab): back to the arrow button
      const menu = this.getMenuElement()
      if (menu && menu.contains(document.activeElement)) {
        this.focusToggle()
      }
    }
  },
  computed: {
    menuId () {
      return `${this.id}-menu`
    },
    componentStyles () {
      return {
        width: this.width
      }
    },
    headerIcon () {
      if (this.updateLabelOnValueUpdate) {
        return this.iconHeader ? this.items.find(item => item.value === this.value).iconLeft : null
      } else {
        return this.iconHeader ? this.items[0].iconLeft : null
      }
    },
    label () {
      const items = this.items
      const index = items.findIndex(item => item.value === this.value)
      return items[this.updateLabelOnValueUpdate ? index : 0].title
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? null : ['align-middle'],
        this.disabled && !this.inert ? 'disabled' : null
      ]
    },
    innerWrapperCssClasses () {
      return [
        `${this.baseCss}-inner-wrapper`,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness)
      ]
    },
    btnCssClasses () {
      return [
        this.makeBorderRadius(this.roundness),
        'border-noround-right'
      ]
    },
    splitCssClasses () {
      return [
        this.makeBorderRadius(this.roundness),
        'border-noround-left'
      ]
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    fontWeight: {
      type: String,
      default: 'medium'
    },
    iconCollapse: {
      type: String,
      default: 'chevron-up'
    },
    iconExpand: {
      type: String,
      default: 'chevron-down'
    },
    iconHeader: {
      type: Boolean,
      default: false
    },
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    itemsDropdownWidth: {
      type: String
    },
    itemsZIndex: {
      type: Number,
      default: 1100
    },
    roundness: {
      type: String,
      default: 'full'
    },
    size: {
      type: String,
      default: 'sm'
    },
    toggleLabel: {
      type: String,
      default: 'More options'
    },
    updateLabelOnValueUpdate: {
      type: Boolean,
      default: true
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'solid'
    },
    value: {
      type: String,
      required: true
    },
    width: {
      type: String
    }
  },
  mounted () {
    this.bind()
  },
  unmounted () {
    this.unbind()
    clearTimeout(this.typedTimeout)
  },
  methods: {
    // the popover closes on outside clicks and Escape; the event closes the other split buttons' items
    bind () {
      this.$emitter.on(this.hideEvent, this.hideDropdown)
    },
    unbind () {
      // only this instance's listener (without the handler, mitt would remove every split button's)
      this.$emitter.off(this.hideEvent, this.hideDropdown)
    },
    onClick (value) {
      this.$emit('update:value', value || this.value)
      this.hideDropdown()
    },
    ifItemIcons (position) {
      return this.items.filter(item => item[position]).length > 0
    },
    // focusIndex: the item to focus once the menu is shown, -1 for the menu itself (a mouse click)
    toggle ($event, focusIndex) {
      // the event closes this one too: remember the state first, so a second click closes it
      const expanded = this.expanded
      if (!expanded) {
        const wrapper = this.$el.querySelector(`[data-split-btn='${this.id}']`)
        this.anchorWidth = wrapper ? `${wrapper.getBoundingClientRect().width}px` : null
      }
      this.$emitter.emit('bc-split-btn:hide')
      this.expanded = !expanded
      if (this.expanded) {
        // a click from the keyboard (Enter/Space) has no detail: its user goes on with the first item
        const keyboard = $event && $event.detail === 0
        this.focusItem(focusIndex !== undefined ? focusIndex : keyboard ? this.nextEnabledIndex(-1, 1) : -1)
      }
    },
    itemId (index) {
      return `${this.id}-item-${index}`
    },
    isItemDisabled (item) {
      return Boolean(item.disabled || item.inert)
    },
    // the next enabled item from index in direction (1 or -1), wrapping around; -1 when there is none
    nextEnabledIndex (index, direction) {
      const count = this.items.length
      for (let step = 1; step <= count; step++) {
        const next = (index + direction * step + count * 2) % count
        if (!this.isItemDisabled(this.items[next])) {
          return next
        }
      }
      return -1
    },
    getMenuElement () {
      return this.$refs.menu ? this.$refs.menu.$el : null
    },
    getFocusedIndex () {
      return this.items.findIndex((item, index) => document.activeElement?.id === this.itemId(index))
    },
    // the list and the list items are table layouts: their table/row/cell roles would break the menu's structure
    syncMenuRoles () {
      const menu = this.getMenuElement()
      if (!menu) {
        return
      }
      menu.querySelectorAll('[role="table"], [role="row"], [role="cell"]').forEach(element => element.setAttribute('role', 'none'))
    },
    // the popover's panel is hidden until it is positioned (hiding it again blurs what was focused): wait for that
    focusItem (index, attempts = 20) {
      // a newer call (e.g. an arrow key) cancels the retries of an older one
      const request = ++this.focusRequest
      const attempt = remaining => {
        if (request !== this.focusRequest || !this.expanded) {
          return
        }
        const popover = this.$refs.popover
        const ready = popover && popover.isVisible && popover.positioned
        const element = index > -1 ? document.getElementById(this.itemId(index)) : this.getMenuElement()
        if (ready && element) {
          this.syncMenuRoles()
          element.focus({ preventScroll: true })
        }
        if ((!ready || document.activeElement !== element) && remaining > 1) {
          setTimeout(() => attempt(remaining - 1), 30)
        }
      }
      attempt(attempts)
    },
    focusToggle () {
      const toggle = this.$el.querySelector(`.${this.baseCss}-split-cell .bc-btn`)
      if (toggle) {
        toggle.focus({ preventScroll: true })
      }
    },
    onItemHover (index) {
      if (!this.isItemDisabled(this.items[index]) && this.getFocusedIndex() !== index) {
        this.focusItem(index)
      }
    },
    // Enter/Space open through the click they cause; the arrow keys open with the first/last item focused
    onToggleKeyDown ($event) {
      if (!['ArrowDown', 'ArrowUp'].includes($event.key) || !this.items.length) {
        return
      }
      $event.preventDefault()
      const index = $event.key === 'ArrowDown' ? this.nextEnabledIndex(-1, 1) : this.nextEnabledIndex(this.items.length, -1)
      if (this.expanded) {
        this.focusItem(index)
      } else {
        this.toggle(null, index)
      }
    },
    onMenuKeyDown ($event) {
      const count = this.items.length
      const current = this.getFocusedIndex()
      switch ($event.key) {
        case 'ArrowDown':
          $event.preventDefault()
          this.focusItem(this.nextEnabledIndex(current, 1))
          break
        case 'ArrowUp':
          $event.preventDefault()
          this.focusItem(this.nextEnabledIndex(current === -1 ? count : current, -1))
          break
        case 'Home':
          $event.preventDefault()
          this.focusItem(this.nextEnabledIndex(-1, 1))
          break
        case 'End':
          $event.preventDefault()
          this.focusItem(this.nextEnabledIndex(count, -1))
          break
        case 'Enter':
        case ' ':
          $event.preventDefault()
          if (current > -1 && !this.isItemDisabled(this.items[current])) {
            this.onClick(this.items[current].value)
          }
          break
        case 'Escape':
          // handled here (the popover would focus its anchor, the main button), so the popover ignores it
          $event.preventDefault()
          this.hideDropdown()
          break
        case 'Tab':
          // no preventDefault: the Tab goes on from the arrow button
          this.hideDropdown()
          break
        default:
          if ($event.key.length === 1 && !$event.ctrlKey && !$event.metaKey && !$event.altKey) {
            this.typeAhead($event.key, current)
          }
      }
    },
    // the next item whose title starts with the typed letters; a repeated letter cycles through its items
    typeAhead (key, current) {
      clearTimeout(this.typedTimeout)
      this.typedTimeout = setTimeout(() => {
        this.typed = ''
      }, 500)
      const typed = this.typed + key.toLowerCase()
      const repeated = typed.split('').every(letter => letter === typed[0])
      this.typed = typed
      const search = repeated ? typed[0] : typed
      const start = repeated || current === -1 ? current + 1 : current
      const count = this.items.length
      for (let step = 0; step < count; step++) {
        const index = (start + step) % count
        const item = this.items[index]
        if (!this.isItemDisabled(item) && String(item.title || '').toLowerCase().startsWith(search)) {
          this.focusItem(index)
          return
        }
      }
    },
    hideDropdown () {
      this.expanded = false
    }
  }
}
</script>
<style>
.bc-split-btn .bc-split-btn-split-cell
{
  width: var(--icon-cell-width);
}

.bc-split-btn .bc-split-btn-btn-cell .bc-btn
{
  padding-left: 20px;
}

/* the focused item looks hovered (the list is teleported: no .bc-split-btn ancestor) */
.bc-app .bc-split-btn-menu .bc-split-btn-item:focus
{
  background: var(--router-link\:hover-light);
}

.bc-app.bc-app-theme-dark .bc-split-btn-menu .bc-split-btn-item:focus
{
  background: var(--router-link\:hover-dark);
}
</style>
