<template>
  <span :class="componentCssClasses" :inert="inert">
    <span v-if="isShown" :class="[`${baseCss}-value`]">{{ shownValue }}</span>
    <span v-else :class="[`${baseCss}-masked`, 'select-none']">
      <span aria-hidden="true">{{ maskedText }}</span>
      <span :class="['sr-only']">{{ spokenMask }}</span>
    </span>
    <bc-btn
      v-if="revealable"
      variant="ghost"
      :color="color"
      :size="size"
      :icon="isShown ? iconHide : iconReveal"
      :icon-provider="iconProvider"
      :loading="loading"
      :disabled="disabled || isEmpty"
      :aria-label="toggleLabel"
      :title="toggleLabel"
      :class="[`${baseCss}-toggle`]"
      @click="toggle" />
    <bc-copy-btn
      v-if="copyable"
      variant="ghost"
      :color="color"
      :size="size"
      :icon-provider="iconProvider"
      :disabled="disabled || isEmpty"
      :text="resolveValue"
      :labels="copyLabels"
      :class="[`${baseCss}-copy`]"
      @copy="$emit('copy')"
      @error="$emit('error', $event)" />
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </span>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCopyBtn from '../copy-btn/copy-btn.vue'
import { isPresent, maskValue } from './mask.js'

const DEFAULT_LABELS = {
  // {label} is the label prop
  reveal: 'Show {label}',
  hide: 'Hide {label}',
  copy: 'Copy {label}',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  // in place of the dots for screen readers, before the characters left visible
  hidden: 'hidden',
  // announced when a value function fails
  failed: 'The value could not be loaded',
  // the label when there is none
  value: 'value'
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcSecret',
  components: {
    BcBtn,
    BcCopyBtn
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('secret'),
      // a function's value is only kept while it is shown
      loaded: null,
      loading: false,
      isShown: this.revealed && typeof this.value !== 'function' && isPresent(this.value),
      announcement: '',
      // counts the requests: a slow answer after hiding or another value is ignored
      request: 0,
      timer: null
    }
  },
  emits: [
    'copy',
    'error',
    'hide',
    'reveal',
    'update:revealed'
  ],
  watch: {
    revealed (value) {
      if (value) {
        this.reveal()
      } else {
        this.hide()
      }
    },
    // another value (e.g. a table row reused for the next record) starts hidden. Functions are left alone: one written
    // in the template is a new one on every render
    value (value, previous) {
      if (typeof value !== 'function' || typeof previous !== 'function') {
        this.hide()
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? 'disabled' : null,
        this.monospace ? `${this.baseCss}-monospace` : null,
        'max-w-full'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isFunction () {
      return typeof this.value === 'function'
    },
    isEmpty () {
      return !this.isFunction && !isPresent(this.value)
    },
    shownValue () {
      return String(this.isFunction ? this.loaded : this.value)
    },
    // { start, end }: the characters left readable, and the dots between them
    mask () {
      return maskValue(this.isFunction ? '' : this.value, this.visibleStart, this.visibleEnd)
    },
    maskedText () {
      if (this.masked) {
        return this.masked
      }
      return this.isEmpty ? '' : `${this.mask.start}${this.maskChar.repeat(Math.max(1, this.maskLength))}${this.mask.end}`
    },
    spokenMask () {
      if (this.masked) {
        // without the dots, which would be read one by one
        return [this.currentLabels.hidden, this.masked.replace(/[•*●·∙]+/g, ' ').trim()].filter(Boolean).join(' ')
      }
      return this.isEmpty ? '' : [this.mask.start, this.currentLabels.hidden, this.mask.end].filter(Boolean).join(' ')
    },
    toggleLabel () {
      return this.withLabel(this.isShown ? this.currentLabels.hide : this.currentLabels.reveal)
    },
    copyLabels () {
      return {
        copy: this.withLabel(this.currentLabels.copy),
        copied: this.currentLabels.copied,
        failed: this.currentLabels.copyFailed
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    copyable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    hideAfter: {
      type: Number,
      default: 0
    },
    iconHide: {
      type: String,
      default: 'eye-off-outline'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconReveal: {
      type: String,
      default: 'eye-outline'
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
    maskChar: {
      type: String,
      default: '•'
    },
    maskLength: {
      type: Number,
      default: 8
    },
    masked: {
      type: String
    },
    monospace: {
      type: Boolean,
      default: false
    },
    revealable: {
      type: Boolean,
      default: true
    },
    revealed: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    value: {
      type: [
        String,
        Number,
        Function
      ]
    },
    visibleEnd: {
      type: Number,
      default: 0
    },
    visibleStart: {
      type: Number,
      default: 0
    }
  },
  mounted () {
    if (this.isShown) {
      this.startTimer()
    } else if (this.revealed) {
      this.reveal()
    }
  },
  beforeUnmount () {
    clearTimeout(this.timer)
    this.request++
  },
  methods: {
    withLabel (text) {
      return String(text).replace('{label}', () => this.label || this.currentLabels.value)
    },
    // the real value as a Promise, also for the copy button: nothing is fetched twice while it is shown
    resolveValue () {
      if (!this.isFunction) {
        return Promise.resolve(this.value)
      }
      if (this.isShown) {
        return Promise.resolve(this.loaded)
      }
      // a Promise of its own, so an error thrown by the function rejects
      return new Promise(resolve => resolve(this.value())).then(value => {
        if (!isPresent(value)) {
          throw new Error('bc-secret: the value function gave no value')
        }
        return value
      })
    },
    toggle () {
      if (this.isShown) {
        this.hide()
      } else {
        this.reveal()
      }
    },
    show () {
      this.isShown = true
      this.startTimer()
      this.emitRevealed(true)
      this.$emit('reveal')
      return true
    },
    // public: shows the value, loading it first when it is a function; resolves to true once it is shown
    reveal () {
      if (this.isShown || this.loading || this.isEmpty) {
        return Promise.resolve(this.isShown)
      }
      this.announcement = ''
      // at once, without waiting for a Promise
      if (!this.isFunction) {
        return Promise.resolve(this.show())
      }
      const request = ++this.request
      this.loading = true
      return this.resolveValue().then(value => {
        if (request !== this.request) {
          return false
        }
        this.loading = false
        this.loaded = value
        return this.show()
      }).catch(error => {
        if (request === this.request) {
          this.loading = false
          this.announcement = this.currentLabels.failed
          this.emitRevealed(false)
          this.$emit('error', error)
        }
        return false
      })
    },
    // public: hides the value and forgets a loaded one
    hide () {
      const wasShown = this.isShown
      clearTimeout(this.timer)
      this.request++
      this.loading = false
      this.isShown = false
      this.loaded = null
      this.emitRevealed(false)
      if (wasShown) {
        this.$emit('hide')
      }
    },
    emitRevealed (value) {
      if (value !== this.revealed) {
        this.$emit('update:revealed', value)
      }
    },
    startTimer () {
      clearTimeout(this.timer)
      if (this.hideAfter > 0) {
        this.timer = setTimeout(() => {
          this.hide()
        }, this.hideAfter)
      }
    }
  }
}
</script>
<style>
.bc-secret
{
  display: inline-flex;
  align-items: center;
  gap: 4px;
  vertical-align: middle;
}

.bc-secret .bc-secret-value
{
  min-width: 0;
  overflow-wrap: anywhere;
}

.bc-secret .bc-secret-masked
{
  white-space: nowrap;
}

.bc-secret .bc-secret-toggle,
.bc-secret .bc-secret-copy
{
  flex-shrink: 0;
}

.bc-secret-monospace .bc-secret-value,
.bc-secret-monospace .bc-secret-masked
{
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
</style>
