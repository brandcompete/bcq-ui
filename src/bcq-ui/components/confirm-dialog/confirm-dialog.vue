<template>
  <bc-dialog-box
    :visible="open"
    :title="dialogTitle"
    :title-bar="!!(current && current.title)"
    :title-color="dialogColor"
    :icon="current ? current.icon : undefined"
    :icon-provider="iconProvider"
    :max-width="maxWidth"
    :min-width="minWidth"
    :content-padding="['p-0']"
    :labels="{ dismiss: currentLabels.cancel }"
    @update:visible="onVisibleUpdate">
    <form v-if="current" :class="[baseCss, 'p-3']" @submit.prevent="accept">
      <p v-if="current.message" :id="`${id}-message`" :class="[`${baseCss}-message`, 'm-0', isPrompt ? 'mb-3' : null]" v-text="current.message" />
      <bc-text-field
        v-if="isPrompt"
        ref="field"
        v-model:value="text"
        :label="current.label"
        :placeholder="current.placeholder"
        :hint="current.hint"
        :type="current.inputType || 'text'"
        :rules="current.rules"
        :max-length="current.maxLength"
        validate-on="submit" />
      <div :class="[`${baseCss}-actions`, 'flex', 'flex-wrap', 'justify-content-end', 'gap-2', 'mt-4']">
        <bc-btn variant="ghost" @click="cancel">{{ current.cancelLabel || currentLabels.cancel }}</bc-btn>
        <bc-btn ref="confirmButton" type="submit" :color="dialogColor">{{ current.confirmLabel || currentLabels.confirm }}</bc-btn>
      </div>
    </form>
  </bc-dialog-box>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'
import BcTextField from '../text-field/text-field.vue'

const DEFAULT_LABELS = {
  cancel: 'Cancel',
  confirm: 'OK',
  // the dialog's name for screen readers when a call gives no title
  confirmTitle: 'Confirm',
  promptTitle: 'Enter a value'
}
// the time the dialog box takes to close, before the next queued dialog opens
const CLOSE_DELAY = 200

// the dialog of this.$bcq.confirm() and prompt(): one instance in the app (e.g. in App.vue) answers every call, one
// at a time (later calls wait in a queue); the call's Promise gets true/false, or the text/null
export default {
  name: 'BcConfirmDialog',
  components: {
    BcBtn,
    BcDialogBox,
    BcTextField
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('confirm-dialog'),
      id: `bc-confirm-dialog-${this.uuid()}`,
      // the calls waiting, the first one shown
      queue: [],
      open: false,
      text: ''
    }
  },
  emits: [
    'answer'
  ],
  computed: {
    current () {
      return this.queue[0] || null
    },
    isPrompt () {
      return !!this.current && this.current.type === 'prompt'
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    dialogTitle () {
      if (!this.current) {
        return undefined
      }
      return this.current.title || this.currentLabels[this.isPrompt ? 'promptTitle' : 'confirmTitle']
    },
    dialogColor () {
      return (this.current && this.current.color) || this.color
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
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    maxWidth: {
      type: String,
      default: '480px'
    },
    minWidth: {
      type: String,
      default: '320px'
    }
  },
  created () {
    this.getEmitter().on('bc-confirm-dialog:open', this.onOpenEvent)
  },
  beforeUnmount () {
    this.getEmitter().off('bc-confirm-dialog:open', this.onOpenEvent)
    clearTimeout(this.nextTimer)
    // nothing is left waiting forever (the first call is already answered while the dialog box closes)
    const waiting = this.nextTimer ? this.queue.slice(1) : this.queue
    waiting.forEach(call => this.resolveCall(call, this.cancelValue(call)))
    this.queue = []
  },
  methods: {
    // { type: 'confirm' | 'prompt', resolve, title, message, ... } from $bcq.confirm()/prompt()
    onOpenEvent (call) {
      if (!call || typeof call.resolve !== 'function') {
        return
      }
      this.queue.push(call)
      if (this.queue.length === 1 && !this.nextTimer) {
        this.show()
      }
    },
    show () {
      this.nextTimer = null
      if (!this.current) {
        return
      }
      this.text = this.isPrompt && this.current.value !== undefined && this.current.value !== null ? String(this.current.value) : ''
      this.open = true
      this.focusContent()
    },
    // after the dialog box took the focus: the prompt's field (its text selected) or the confirm button
    focusContent () {
      this.$nextTick(() => {
        this.$nextTick(() => {
          if (this.isPrompt) {
            const field = this.$refs.field
            const input = field && field.$el.querySelector('input, textarea')
            if (input) {
              input.focus()
              input.select()
            }
          } else if (this.$refs.confirmButton) {
            this.$refs.confirmButton.$el.focus()
          }
        })
      })
    },
    cancelValue (call) {
      return call.type === 'prompt' ? null : false
    },
    resolveCall (call, value) {
      call.resolve(value)
      this.$emit('answer', { type: call.type, value })
    },
    accept () {
      const call = this.current
      if (!call || !this.open) {
        return
      }
      if (call.type !== 'prompt') {
        this.close(true)
        return
      }
      this.$refs.field.validate().then(valid => {
        if (valid && this.current === call && this.open) {
          this.close(this.text)
        }
      })
    },
    cancel () {
      if (this.current && this.open) {
        this.close(this.cancelValue(this.current))
      }
    },
    // the dialog box closed itself (Escape, its close button, a route change)
    onVisibleUpdate (visible) {
      if (!visible) {
        this.cancel()
      }
    },
    // answers the shown call; the next one opens once the dialog box has closed (it returns the focus first)
    close (value) {
      // stays first (and shown) while the dialog box closes
      const call = this.current
      this.open = false
      this.resolveCall(call, value)
      this.nextTimer = setTimeout(() => {
        this.queue.shift()
        this.show()
      }, CLOSE_DELAY)
    }
  }
}
</script>
