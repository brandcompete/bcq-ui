<template>
  <span :class="componentCssClasses">
    <bc-btn
      :block="block"
      :color="currentColor"
      :disabled="disabled"
      :elevation="elevation"
      :font-weight="fontWeight"
      :icon="hasLabel ? null : currentIcon"
      :icon-left="hasLabel ? currentIcon : null"
      :icon-provider="iconProvider"
      :inert="inert"
      :roundness="roundness"
      :size="size"
      :uppercase="uppercase"
      :variant="variant"
      :aria-label="hasLabel ? null : currentLabel"
      :title="currentLabel"
      :class="[`${baseCss}-button`]"
      @click="copy">
      <template v-if="hasLabel">
        <slot :state="state">{{ shownLabel }}</slot>
      </template>
    </bc-btn>
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </span>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import { copyText } from './clipboard.js'

const DEFAULT_LABELS = {
  copy: 'Copy',
  copied: 'Copied',
  failed: 'Copy failed'
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcCopyBtn',
  components: {
    BcBtn
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('copy-btn'),
      // idle, copied or failed
      state: 'idle',
      announcement: '',
      timer: null
    }
  },
  emits: [
    'copy',
    'error'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.state}`,
        this.block ? 'block' : ['inline-block', 'align-middle']
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    hasLabel () {
      return Boolean(this.label || this.$slots.default)
    },
    currentIcon () {
      if (this.state === 'copied') {
        return this.copiedIcon
      }
      return this.state === 'failed' ? this.failedIcon : this.icon
    },
    currentColor () {
      if (this.state === 'copied') {
        return this.copiedColor || this.color
      }
      return this.state === 'failed' ? this.failedColor || this.color : this.color
    },
    // the button's name and tooltip: what a click does, or what just happened
    currentLabel () {
      if (this.state === 'idle') {
        return this.label || this.currentLabels.copy
      }
      return this.currentLabels[this.state]
    },
    shownLabel () {
      return this.state === 'idle' ? this.label : this.currentLabels[this.state]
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
    copiedColor: {
      type: String,
      default: 'success'
    },
    copiedDuration: {
      type: Number,
      default: 2000
    },
    copiedIcon: {
      type: String,
      default: 'check'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    failedColor: {
      type: String,
      default: 'danger'
    },
    failedIcon: {
      type: String,
      default: 'close'
    },
    fontWeight: {
      type: String,
      default: 'medium'
    },
    icon: {
      type: String,
      default: 'content-copy'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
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
    roundness: {
      type: String,
      default: 'full'
    },
    size: {
      type: String,
      default: 'sm'
    },
    target: {
      type: String
    },
    text: {
      type: [String, Function]
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'soft'
    }
  },
  beforeUnmount () {
    clearTimeout(this.timer)
  },
  methods: {
    // the text to copy: text (a function may return a Promise), else the target's value or text content
    resolveText () {
      if (typeof this.text === 'function') {
        // a Promise of its own, so an error thrown by the function rejects
        return new Promise(resolve => resolve(this.text()))
      }
      if (this.text !== undefined && this.text !== null) {
        return Promise.resolve(this.text)
      }
      const element = this.target ? document.querySelector(this.target) : null
      if (!element) {
        return Promise.resolve('')
      }
      const isField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName)
      return Promise.resolve(isField ? element.value : element.textContent)
    },
    // copies and shows the result; resolves to true when copied, false when there was nothing to copy or it failed
    copy () {
      return this.resolveText().then(value => {
        const text = value === undefined || value === null ? '' : String(value)
        if (!text) {
          return false
        }
        return copyText(text, this.$el).then(() => {
          this.showState('copied')
          this.$emit('copy', text)
          return true
        })
      }).catch(error => {
        this.showState('failed')
        this.$emit('error', error)
        return false
      })
    },
    showState (state) {
      clearTimeout(this.timer)
      this.state = state
      // emptied first, so the same message is announced again on the next copy
      this.announcement = ''
      this.$nextTick(() => {
        this.announcement = this.currentLabels[state]
      })
      this.timer = setTimeout(() => {
        this.reset()
      }, this.copiedDuration)
    },
    // back to the copy icon and label
    reset () {
      clearTimeout(this.timer)
      this.state = 'idle'
      this.announcement = ''
    }
  }
}
</script>
