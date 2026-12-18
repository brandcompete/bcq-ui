<template>
  <bc-container v-if="visible" :tag="tag" :inert="inert" :display="block ? 'block' : 'inline-block'" :class="componentCssClasses" :style="componentStyle">
    <bc-table-layout role="none" y-align="middle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" v-if="icon" :class="[`${baseCss}-icon-cell`, padding]" x-align="center">
          <bc-icon :name="icon" :provider="iconProvider" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" x-align="center" :class="[icon ? null : 'pl-3', dismissible ? null : 'pr-3', 'w-full', !icon && !dismissible ? 'py-1' : null]">
          <div :class="['truncate', width ? ['w-11', 'm-auto'] : null]">
            <slot />
          </div>
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" v-if="dismissible" :class="[`${baseCss}-icon-cell`, padding]" x-align="center">
          <button type="button" :title="currentLabels.dismiss" :aria-label="currentLabels.dismiss" :class="[`${baseCss}-dismiss`, 'cursor-pointer']" @click="$emit('update:visible', false)">
            <bc-icon :name="dismissIcon" :provider="iconProvider" />
          </button>
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

const DEFAULT_LABELS = {
  dismiss: 'Remove'
}

export default {
  name: 'BcChip',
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
      baseCss: this.componentBaseCss('chip')
    }
  },
  emits: [
    'update:visible'
  ],
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    componentStyle () {
      return {
        width: this.width
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? null : 'align-middle',
        this.uppercase ? 'uppercase' : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.clickable ? ['cursor-pointer'] : ['cursor-default'],
        this.makeFontSize(this.fontSize),
        this.makeBorderRadius(this.roundness),
        this.makeUiColorVariant(this.color, this.variant),
        this.makeElevation(this.elevation),
        this.makeFontWeight(this.fontWeight),
        'overflow-hidden',
        'select-none'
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
    clickable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    dismissIcon: {
      type: String,
      default: 'close-circle'
    },
    dismissible: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    fontSize: {
      type: String,
      default: 'sm'
    },
    fontWeight: {
      type: String,
      default: 'normal'
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false,
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    padding: {
      type: Array,
      default () {
        return ['p-1']
      }
    },
    roundness: {
      type: String,
      default: 'full'
    },
    tag: {
      type: String,
      default: 'div'
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'solid'
    },
    visible: {
      type: Boolean,
      default: true
    },
    width: {
      type: String
    }
  }
}
</script>
<style>
/* the dismiss button: only the icon shows */
.bc-chip .bc-chip-dismiss
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-chip .bc-chip-dismiss:focus-visible
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}

.bc-chip .bc-chip-icon-cell
{
  min-width: var(--icon-cell-width);
}

.bc-chip .bc-chip-icon-cell .bc-icon
{
  font-size: inherit;
}
</style>
