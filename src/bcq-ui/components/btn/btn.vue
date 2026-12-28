<template>
  <component :is="tag" :to="to" v-bind="makeHref(href)" :style="style" :disabled="tag === 'button' ? disabled : null" :type="tag === 'button' ? type : null" :aria-busy="loading ? 'true' : null" :class="componentCssClasses">
    <bc-table-layout role="none" :class="[`text-${size}`, 'inline-table', 'w-auto']" y-align="middle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" v-if="iconLeft" x-align="right" :class="[`${baseCss}-icon`, `${baseCss}-icon-left`]">
          <bc-icon v-if="iconLeft" :name="iconLeft" :provider="iconProvider" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" x-align="center" :class="[`${baseCss}-label-cell`]">
          <template v-if="icon && (!iconLeft && !iconRight) && !loading">
            <div :class="labelCssClasses">{{ baseCss }}</div>
            <bc-icon :provider="iconProvider" :name="icon" :class="[`${baseCss}-icon-only`]" />
          </template>
          <div :class="labelCssClasses" v-else>
            <slot />
          </div>
          <bc-icon v-if="loading" :provider="iconProvider" :name="iconLoading" :class="['animate-spin']" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" v-if="iconRight" x-align="left" :class="[`${baseCss}-icon`, `${baseCss}-icon-right`]">
          <bc-icon v-if="iconRight" :name="iconRight" :provider="iconProvider" />
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </component>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcBtn',
  components: {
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
      baseCss: this.componentBaseCss('btn')
    }
  },
  computed: {
    style () {
      return {
        width: this.width
      }
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        'truncate',
        `font-${this.fontWeight}`
      ]
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      const inert = this.inert
      return [
        baseCss,
        this.loading ? `${baseCss}-loading` : null,
        this.icon ? `${baseCss}-icon-only` : null,
        this.iconLeft ? `${baseCss}-with-icon-left` : null,
        this.iconRight ? `${baseCss}-with-icon-right` : null,
        this.block ? ['block', 'w-full'] : ['inline-block', 'align-middle'],
        this.uppercase ? 'uppercase' : null,
        this.disabled && !this.inert ? ['disabled'] : null,
        this.loading ? ['cursor-default', 'pointer-events-none'] : null,
        inert ? ['cursor-default', 'pointer-events-none'] : 'cursor-pointer',
        `${baseCss}-${this.size}`,
        `shadow-${this.elevation}`,
        `bg-${this.color}-${this.variant}`,
        `border-round-${this.roundness}`,
        'select-none',
        'text-center',
        'align-middle',
        'outline-none',
        'relative',
        'overflow-hidden',
        'transition-ease-out',
        'transition-all'
      ]
    }
  },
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
    href: {
      type: String
    },
    icon: {
      type: String
    },
    iconLeft: {
      type: String
    },
    iconLoading: {
      type: String,
      default: 'loading'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconRight: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'full'
    },
    tag: {
      type: String,
      default: 'button'
    },
    to: {
      type: String
    },
    type: {
      type: String,
      default: 'button',
      validator: value => {
        return ['button', 'submit', 'reset'].includes(value)
      }
    },
    size: {
      type: String,
      default: 'sm'
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'solid'
    },
    width: {
      type: String
    }
  }
}
</script>
<style>
/* paddings per size (.bc-btn-<size>): --bc-btn-padding-y above and below the label, --bc-btn-padding-x at the sides */
.bc-btn-3xs
{
  --bc-btn-padding-y: 2px;
  --bc-btn-padding-x: 6px;
}

.bc-btn-2xs
{
  --bc-btn-padding-y: 3px;
  --bc-btn-padding-x: 8px;
}

.bc-btn-xs
{
  --bc-btn-padding-y: 4px;
  --bc-btn-padding-x: 10px;
}

.bc-btn-sm
{
  --bc-btn-padding-y: 4px;
  --bc-btn-padding-x: 12px;
}

.bc-btn-base,
.bc-btn-md
{
  --bc-btn-padding-y: 6px;
  --bc-btn-padding-x: 14px;
}

.bc-btn-lg
{
  --bc-btn-padding-y: 7px;
  --bc-btn-padding-x: 16px;
}

.bc-btn-xl
{
  --bc-btn-padding-y: 8px;
  --bc-btn-padding-x: 18px;
}

.bc-btn-2xl
{
  --bc-btn-padding-y: 10px;
  --bc-btn-padding-x: 24px;
}

.bc-btn-3xl
{
  --bc-btn-padding-y: 12px;
  --bc-btn-padding-x: 28px;
}

.bc-btn-4xl
{
  --bc-btn-padding-y: 14px;
  --bc-btn-padding-x: 32px;
}

.bc-btn-5xl
{
  --bc-btn-padding-y: 16px;
  --bc-btn-padding-x: 40px;
}

.bc-btn-6xl
{
  --bc-btn-padding-y: 20px;
  --bc-btn-padding-x: 48px;
}

.bc-btn-7xl
{
  --bc-btn-padding-y: 22px;
  --bc-btn-padding-x: 52px;
}

.bc-btn-8xl
{
  --bc-btn-padding-y: 24px;
  --bc-btn-padding-x: 60px;
}

.bc-btn .bc-btn-label
{
  padding: var(--bc-btn-padding-y, 4px) var(--bc-btn-padding-x, 12px);
}

/* next to an icon: the icon takes the outer padding (a bit less, it has some space of its own), the label keeps a gap */
.bc-btn .bc-btn-icon-left
{
  padding-left: calc(var(--bc-btn-padding-x, 12px) * .75);
}

.bc-btn .bc-btn-icon-right
{
  padding-right: calc(var(--bc-btn-padding-x, 12px) * .75);
}

.bc-btn.bc-btn-with-icon-left .bc-btn-label
{
  padding-left: .25em;
}

.bc-btn.bc-btn-with-icon-right .bc-btn-label
{
  padding-right: .25em;
}

/* icon only and loading: square, the icon is as wide as the hidden label's line is high */
.bc-btn.bc-btn-icon-only .bc-btn-label-cell,
.bc-btn.bc-btn-loading .bc-btn-label-cell
{
  padding-left: var(--bc-btn-padding-y, 4px);
  padding-right: var(--bc-btn-padding-y, 4px);
}

/* keyboard focus: a ring in the theme's text color with a gap in its background, as box-shadow (colors.css removes
   the outline of every element with "outline" in a class name, such as outline-none) */
.bc-btn:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .bc-btn:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

.bc-btn:active
{
  outline: solid 1px var(--text-theme-dark);
  outline-offset: -1px;
  box-shadow: none;
}

.bc-app-theme-dark .bc-btn:active
{
  outline-color: var(--text-theme-light);
}

.bc-btn::before
{
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(255, 255, 255, .1);
  transition: all .2s ease-in-out;
}

.bc-btn:hover::before
{
  background: rgba(255, 255, 255, 0);
}

.bc-btn.bc-btn-loading .bc-btn-icon
{
  display: none;
}

.bc-btn.bc-btn-loading .bc-btn-label,
.bc-btn.bc-btn-icon-only .bc-btn-label
{
  display: inline-block;
  vertical-align: middle;
  width: 21px;
  margin-left: -21px;
  overflow: hidden;
  visibility: hidden;
  padding-left: 0;
  padding-right: 0;
}

/* while loading the label stays the button's name for screen readers (opacity, not visibility); the icon-only
   button's hidden label is a placeholder text, kept from them */
.bc-btn.bc-btn-loading .bc-btn-label
{
  opacity: 0;
  visibility: visible;
}
</style>
