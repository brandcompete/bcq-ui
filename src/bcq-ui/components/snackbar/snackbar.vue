<template>
  <bc-container :class="componentCssClasses" :style="componentStyles">
    <bc-table-layout role="none" y-align="middle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell
          role="status"
          :aria-live="message && message.color === 'danger' ? 'assertive' : 'polite'"
          aria-atomic="true"
          :class="[padding, 'text-left']">{{ message ? message.message : null }}</bc-table-layout-cell>
        <bc-table-layout-cell role="none" :class="[padding, `${baseCss}-icon-cell`, 'text-center']">
          <button type="button" :tabindex="message ? null : -1" :title="currentLabels.dismiss" :aria-label="currentLabels.dismiss" :class="[`${baseCss}-dismiss`, 'cursor-pointer']" @click="dismiss">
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
  dismiss: 'Close'
}

export default {
  name: 'BcSnackbar',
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
      message: null,
      timer: null,
      baseCss: this.componentBaseCss('snackbar')
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    componentCssClasses () {
      const bottom = this.bottom
      const message = this.message
      const baseCss  = this.baseCss
      const offset = this.offset
      return [
        baseCss,
        // a message may give only one of them (e.g. { color: 'success' })
        this.makeUiColorVariant((message && message.color) || 'primary', (message && message.variant) || 'solid'),
        this.makeElevation(this.elevation),
        this.makeFontSize(this.size),
        this.makeBorderRadius(this.roundness),
        bottom ? message ? 'bottom-0' : `${baseCss}-bottom-hidden` : message ? 'top-0' : `${baseCss}-top-hidden`,
        bottom ? offset === 0 ? 'border-noround-bottom' : null : offset === 0 ? 'border-noround-top' : null,
        'transition-all',
        'transition-duration-200',
        'transition-ease-in-out',
        'fixed',
        'left-50',
        '-translate-x-50',
        'select-none',
        `my-${offset}`
      ]
    },
    componentStyles () {
      return {
        width: this.width,
        zIndex: this.zIndex
      }
    }
  },
  props: {
    bottom: {
      type: Boolean,
      default: true
    },
    dismissIcon: {
      type: String,
      default: 'close-circle-outline'
    },
    elevation: {
      type: String,
      default: 'xl'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    offset: {
      type: Number,
      default: 3
    },
    padding: {
      type: Array,
      default () {
        return ['p-2']
      }
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: 'sm'
    },
    width: {
      type: String,
      default: '260px'
    },
    zIndex: {
      type: Number,
      default: 1000
    }
  },
  watch: {
    message () {
      clearTimeout(this.timer)
      if (this.message && this.message.autoCloseDelay) {
        this.timer = this.sleep(this.message.autoCloseDelay).then(this.dismiss)
      }
    }
  },
  created () {
    this.bind()
  },
  beforeUnmount () {
    this.getEmitter().off('bc-snackbar:message', this.onMessage)
  },
  methods: {
    bind () {
      this.getEmitter().on('bc-snackbar:message', this.onMessage)
    },
    onMessage (data) {
      this.message = data
    },
    dismiss () {
      this.message = null
    }
  }
}
</script>
<style>
/* the dismiss button: only the icon shows */
.bc-snackbar .bc-snackbar-dismiss
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-snackbar .bc-snackbar-dismiss:focus-visible
{
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.bc-snackbar .bc-snackbar-icon-cell
{
  width: var(--icon-cell-width);
}

.bc-snackbar .bc-icon
{
  font-size: inherit;
}

.bc-snackbar.bc-snackbar-bottom-hidden
{
  bottom: -100px;
}

.bc-snackbar.bc-snackbar-top-hidden
{
  top: -100px;
}

@media (max-width: 480px)
{
  .bc-snackbar
  {
    width: 90% !important;
  }
}
</style>
