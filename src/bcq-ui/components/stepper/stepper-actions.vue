<template>
  <bc-container :class="componentCssClasses">
    <bc-table-layout equal-cells>
      <bc-table-layout-row>
        <bc-table-layout-cell>
          <bc-btn block :color="color" :size="size" :variant="variant" :uppercase="uppercase" :icon-provider="iconProvider" :icon-left="previousIcon" :disabled="previousDisabled" @click="$emit('previous')">{{ previousLabel }}</bc-btn>
        </bc-table-layout-cell>
        <bc-table-layout-cell />
        <bc-table-layout-cell>
          <bc-btn block :color="color" :size="size" :variant="variant" :uppercase="uppercase" :icon-provider="iconProvider" :icon-right="nextIcon" :loading="loading" :disabled="nextDisabled" @click="$emit('next')">{{ nextLabel }}</bc-btn>
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

// internal: the previous/next buttons of <bc-stepper>, rendered in both its horizontal and vertical layout.
// Registered locally in bc-stepper (not installed, not exported), so it has no docs, types or bundler entry
export default {
  name: 'BcStepperActions',
  components: {
    BcBtn,
    BcContainer,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('stepper-actions')
    }
  },
  emits: [
    'next',
    'previous'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'mt-4'
      ]
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    loading: {
      type: Boolean,
      default: false
    },
    nextDisabled: {
      type: Boolean,
      default: false
    },
    nextIcon: {
      type: String
    },
    nextLabel: {
      type: String,
      default: 'Next'
    },
    previousDisabled: {
      type: Boolean,
      default: false
    },
    previousIcon: {
      type: String
    },
    previousLabel: {
      type: String,
      default: 'Previous'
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
    }
  }
}
</script>
