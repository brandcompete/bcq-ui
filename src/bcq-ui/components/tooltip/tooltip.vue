<template>
  <!-- one instance in the app, shown through the event bus: a bc-popover anchored to the target. The panel itself is
  invisible (no background, border or shadow); the colored box inside it is the tooltip, with its callout -->
  <bc-popover
    ref="popover"
    trigger="manual"
    :visible="!hidden"
    :anchor="target"
    :placement="placementInternal || placement"
    :offset="pointer ? 12 : 4"
    :width="widthInternal"
    :z-index="zIndexInternal || zIndex"
    :border-width="0"
    :close-on-click-outside="false"
    elevation="none"
    :class="[`${baseCss}-panel`]"
    @update:visible="!$event && dismiss()">
    <bc-container :class="componentCssClasses">
      <bc-table-layout :class="['relative']" y-align="top">
        <bc-table-layout-row>
          <bc-table-layout-cell :class="['p-1', dismissibleInternal ? 'pr-0' : null]">
            <bc-container v-html="content" />
          </bc-table-layout-cell>
          <bc-table-layout-cell v-if="dismissibleInternal" :class="['p-1', 'pl-0', `${baseCss}-close-icon-cell`]" x-align="center">
            <bc-icon :name="dismissIcon" :provider="iconProvider" :class="['cursor-pointer']" @click="dismiss" />
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
  </bc-popover>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcTooltip',
  components: {
    BcContainer,
    BcIcon,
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
      hidden: true,
      // the element the tooltip points at (data.target of bc-tooltip:show)
      target: null,
      zIndexInternal: null,
      baseCss: this.componentBaseCss('tooltip'),
      colorInternal: null,
      sizeInternal: null,
      placementInternal: null,
      roundnessInternal: null,
      dismissibleInternal: false,
      widthInternal: undefined,
      content: null
    }
  },
  computed: {
    // the colored box (the popover places it; the callout side follows the popover's placement, flipped or not)
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.pointer ? `${baseCss}-pointer` : null,
        this.colorInternal,
        this.sizeInternal,
        this.roundnessInternal,
        this.makeElevation(this.elevation),
        'relative',
        'cursor-default'
      ]
    }
  },
  props: {
    dismissible: {
      type: Boolean,
      default: false
    },
    dismissIcon: {
      default: 'close-circle'
    },
    color: {
      type: String,
      default: 'secondary'
    },
    elevation: {
      type: String,
      default: 'xl'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    placement: {
      type: String,
      default: 'top',
      validator: value => {
        return [
          'top',
          'right',
          'bottom',
          'left'
        ].includes(value)
      }
    },
    pointer: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    width: {
      type: String
    },
    zIndex: {
      type: Number,
      default: 1300
    }
  },
  mounted () {
    this.bind()
  },
  beforeUnmount () {
    const emitter = this.getEmitter()
    emitter.off('bc-tooltip:show', this.show)
    emitter.off('bc-tooltip:hide', this.dismiss)
    window.removeEventListener('scroll', this.dismiss)
  },
  methods: {
    bind () {
      const emitter = this.getEmitter()
      emitter.on('bc-tooltip:show', this.show)
      emitter.on('bc-tooltip:hide', this.dismiss)
      // the target may scroll away: the tooltip closes rather than following it
      window.addEventListener('scroll', this.dismiss)
    },
    /**
     * data: {
     *   target: HTMLElement,
     *   content: String (HTML),
     *   zIndex, color, variant, size, placement, roundness, width, dismissible: override the props
     * }
     */
    show (data) {
      this.target = data.target
      this.zIndexInternal = data.zIndex || this.zIndex
      this.colorInternal = this.makeUiColorVariant(data.color || this.color, data.variant || this.variant)
      this.sizeInternal = this.makeFontSize(data.size || this.size)
      this.placementInternal = data.placement || this.placement
      this.roundnessInternal = this.makeBorderRadius(data.roundness || this.roundness)
      this.dismissibleInternal = data.dismissible || this.dismissible
      this.widthInternal = data.width || this.width || undefined
      this.content = data.content
      this.hidden = false
    },
    dismiss () {
      this.hidden = true
    }
  }
}
</script>
<style>
/* the popover panel only places the tooltip: no background, and the callout may stick out of it */
.bc-popover.bc-tooltip-panel,
.bc-app-theme-dark .bc-popover.bc-tooltip-panel
{
  background: transparent;
  overflow: visible;
}

/* the callout: a rotated square, clipped to a triangle, pointing at the target's center
(--bc-popover-anchor-x/-y from the popover, kept clear of the rounded corners) */
.bc-tooltip.bc-tooltip-pointer::after
{
  content: '';
  width: 16px;
  height: 16px;
  background: inherit;
  box-shadow: inherit;
  display: block;
  position: absolute;
  transform: rotate(45deg);
  z-index: 0;
}

.bc-popover-top .bc-tooltip.bc-tooltip-pointer::after,
.bc-popover-bottom .bc-tooltip.bc-tooltip-pointer::after
{
  left: clamp(12px, var(--bc-popover-anchor-x, 50%), calc(100% - 12px));
  margin-left: -8px;
}

.bc-popover-right .bc-tooltip.bc-tooltip-pointer::after,
.bc-popover-left .bc-tooltip.bc-tooltip-pointer::after
{
  top: clamp(12px, var(--bc-popover-anchor-y, 50%), calc(100% - 12px));
  margin-top: -8px;
  margin-left: -8px;
}

.bc-popover-top .bc-tooltip.bc-tooltip-pointer::after
{
  top: 100%;
  margin-top: -8px;
  clip-path: polygon(0 100%, 100% 100%, 100% 0);
}

.bc-popover-bottom .bc-tooltip.bc-tooltip-pointer::after
{
  top: 0;
  margin-top: -8px;
  clip-path: polygon(0 100%, 0 0, 100% 0);
}

.bc-popover-right .bc-tooltip.bc-tooltip-pointer::after
{
  left: 0;
  clip-path: polygon(0 0, 0% 100%, 100% 100%);
}

.bc-popover-left .bc-tooltip.bc-tooltip-pointer::after
{
  left: 100%;
  clip-path: polygon(0 0, 100% 0, 100% 100%);
}
</style>
