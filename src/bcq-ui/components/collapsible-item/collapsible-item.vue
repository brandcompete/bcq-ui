<template>
  <bc-container tag="li" :class="componentCssClasses" :inert="inert">
    <!-- a layout table, not a data table: the label cell is the button (the left/right slots may hold their own controls) -->
    <bc-table-layout role="none" :class="headerCssClasses" y-align="middle" @click="toggle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" v-if="icon" aria-hidden="true" :class="[`${baseCss}-header-icon`, 'text-center', 'p-2']">
          <bc-icon :name="icon" :provider="parent.iconProvider" :class="['align-bottom']" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" @click.stop :class="['p-2', 'text-left']" v-if="$slots['left']">
          <slot name="left" />
        </bc-table-layout-cell>
        <bc-table-layout-cell
          role="button"
          :id="`${id}-header`"
          :tabindex="disabled || inert ? null : 0"
          :aria-expanded="expanded ? 'true' : 'false'"
          :aria-controls="`${id}-content`"
          :aria-disabled="disabled ? 'true' : null"
          :class="['py-2', icon ? null : ['pl-2'], 'pr-2', 'w-full', `font-${parent.headerFontWeight}`, `${baseCss}-header-button`, 'outline-none']"
          @keydown="onHeaderKeyDown">
          <bc-container v-if="label" v-text="label" :class="['truncate']" />
          <bc-container v-if="subLabel" v-text="subLabel" :class="['truncate', 'text-xs', 'font-normal', 'opacity-75']" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" @click.stop :class="['p-2', 'text-right']" v-if="$slots['right']">
          <slot name="right" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" aria-hidden="true" :class="[`${baseCss}-header-icon`, 'p-2']">
          <bc-icon :name="parent[expanded ? 'iconCollapse' : 'iconExpand']" :provider="parent.iconProvider" :class="['align-bottom']" />
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <!-- collapsed: inert, so Tab and screen readers skip the hidden content -->
    <bc-container role="region" :id="`${id}-content`" :aria-labelledby="`${id}-header`" :inert="!expanded" :class="contentCssClasses" :style="contentStyle">
      <bc-container :class="[parent.contentPadding, `text-${parent.contentSize}`]">
        <bc-container v-if="$slots['top']">
          <slot name="top" />
        </bc-container>
        <slot />
        <bc-container v-if="$slots['bottom']">
          <slot name="bottom" />
        </bc-container>
      </bc-container>
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

// @todo: hover for headers
export default {
  name: 'BcCollapsibleItem',
  components: {
    BcContainer,
    BcIcon,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      multiple: false,
      id: this.uuid(),
      baseCss: this.componentBaseCss('collapsible-item'),
      events: {
        collapse: 'bc-collapsible-item:collapse',
        update: 'update:expanded',
        expandAll: 'bc-collapsible:expand-all',
        collapseAll: 'bc-collapsible:collapse-all',
      }
    }
  },
  emits: [
    'update:expanded'
  ],
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    expanded: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    subLabel: {
      type: String
    }
  },
  computed: {
    contentStyle () {
      const maxHeight = this.parent.contentMaxHeight
      return {
        maxHeight,
        overflow: maxHeight ? 'auto' : 'hidden'
      }
    },
    parent () {
      return this.$parent.$props
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        `${baseCss}-${this.expanded ? 'expanded' : 'collapsed'}`
      ]
    },
    headerCssClasses () {
      return [
        'cursor-pointer',
        'select-none',
        `${this.baseCss}-header`,
        'transition-all',
        `transition-duration-${this.parent.animationSpeed}`,
        `text-${this.parent.headerSize}`
      ]
    },
    contentCssClasses () {
      const baseCss = this.baseCss
      const expanded = this.expanded
      return [
        `${baseCss}-container`,
        'transition-all',
        `transition-duration-${this.parent.animationSpeed}`,
        expanded ? ['animate-height'] : ['h-0', 'overflow-hidden', 'p-0'],
        `${baseCss}-container-${expanded ? 'expanded' : 'collapsed'}`
      ]
    }
  },
  mounted () {
    this.init()
  },
  created () {
    this.bind()
  },
  unmounted () {
    const emitter = this.$emitter
    const events = this.events
    emitter.off(events.collapse, this.onCollapse)
    emitter.off(events.expandAll, this.expand)
    emitter.off(events.collapseAll, this.collapse)
  },
  methods: {
    init () {
      this.multiple = this.parent.multiple
    },
    onHeaderKeyDown ($event) {
      if ($event.key === 'Enter' || $event.key === ' ') {
        $event.preventDefault()
        this.toggle()
      }
    },
    toggle () {
      const events = this.events
      this.$emit(events.update, !this.expanded)
      if (!this.multiple) {
        // only the other items of the same collapsible close
        this.$emitter.emit(events.collapse, {
          id: this.id,
          collapsible: this.$parent
        })
      }
    },
    bind () {
      const emitter = this.$emitter
      const events = this.events
      emitter.on(events.collapse, this.onCollapse)
      emitter.on(events.expandAll, this.expand)
      emitter.on(events.collapseAll, this.collapse)
    },
    // { id, collapsible }: the other items of that collapsible close; no payload (emitted as null, as before 3.9.1):
    // every item closes
    onCollapse (payload) {
      if (!payload) {
        this.collapse()
        return
      }
      const { id, collapsible } = payload
      if (this.id !== id && collapsible === this.$parent) {
        this.collapse()
      }
    },
    expand () {
      this.$emit(this.events.update, true)
    },
    collapse () {
      this.$emit(this.events.update, false)
    }
  }
}
</script>
<style>
.bc-collapsible-item .bc-collapsible-item-header .bc-collapsible-item-header-icon
{
  width: var(--icon-cell-width);
}

/* a table cell grows to its content's min-content width, so the labels would widen the header instead of
   truncating; with max-width 0 the full-width label cell only takes the room the other cells leave */
.bc-collapsible-item .bc-collapsible-item-header .bc-table-layout-cell.w-full
{
  max-width: 0;
}

/* keyboard focus on the header */
.bc-collapsible-item .bc-collapsible-item-header-button:focus-visible
{
  box-shadow: inset 0 0 0 2px currentColor;
}

.bc-collapsible-item .bc-collapsible-item-header
{
  background: var(--collapsible-header-background-light);
  border-bottom: solid 1px var(--collapsible-header-border-light);
}

.bc-app-theme-dark .bc-collapsible-item .bc-collapsible-item-header
{
  background: var(--collapsible-header-background-dark);
  border-bottom-color: var(--collapsible-header-border-dark);
}

.bc-collapsible-item-expanded .bc-collapsible-item-header
{
  background: var(--collapsible-header-background-expanded-light);
}

.bc-app-theme-dark .bc-collapsible-item-expanded .bc-collapsible-item-header
{
  background: var(--collapsible-header-background-expanded-dark);
}
</style>
