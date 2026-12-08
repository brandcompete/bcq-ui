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
            <bc-btn @click.prevent.stop="toggle" :color="color" :size="size" :variant="variant" elevation="none" roundness="none" block :class="splitCssClasses" :icon-provider="iconsProvider" :icon="expanded ? iconCollapse : iconExpand" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
      <!-- the items: a popover under the buttons (teleported, so no container clips them; it flips above when there is no room) -->
      <bc-popover
        v-if="items.length"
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
          <bc-list divider hoverable>
            <bc-list-item @click="onClick(item.value)" v-for="item in items" :class="[disabled || inert ? null : 'cursor-pointer']" :disabled="item.disabled" :inert="item.inert">
              <bc-list-item-icon v-if="ifItemIcons('iconLeft')">
                <bc-icon :provider="iconsProvider" :name="item.iconLeft || 'home'" :class="[!item.iconLeft ? 'invisible' : null]" />
              </bc-list-item-icon>
              <bc-list-item-content>
                <bc-list-item-content-title v-if="item.title" v-text="item.title" />
                <bc-list-item-content-sub-title v-if="item.subTitle" v-text="item.subTitle" />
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

export default {
  name: 'BcSplitBtn',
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
      baseCss: this.componentBaseCss('split-btn')
    }
  },
  computed: {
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
    toggle () {
      // the event closes this one too: remember the state first, so a second click closes it
      const expanded = this.expanded
      if (!expanded) {
        const wrapper = this.$el.querySelector(`[data-split-btn='${this.id}']`)
        this.anchorWidth = wrapper ? `${wrapper.getBoundingClientRect().width}px` : null
      }
      this.$emitter.emit('bc-split-btn:hide')
      this.expanded = !expanded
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
</style>
