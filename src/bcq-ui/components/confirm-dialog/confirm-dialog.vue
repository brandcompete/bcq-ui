<template>
  <bc-dialog-box
    :visible="open"
    :title="dialogTitle"
    :title-bar="!isMacos && !!(current && current.title)"
    :title-color="dialogColor"
    :icon="current && !isMacos ? current.icon : undefined"
    :icon-provider="iconProvider"
    :dismiss-button="!isMacos"
    :max-width="isMacos ? MACOS_WIDTH : maxWidth"
    :min-width="isMacos ? MACOS_WIDTH : minWidth"
    :content-padding="['p-0']"
    :labels="{ dismiss: currentLabels.cancel }"
    :class="[isMacos ? `${baseCss}-box-macos` : null]"
    :style="isMacos ? macosStyle : null"
    @update:visible="onVisibleUpdate">
    <form v-if="current && isMacos" :class="[baseCss, `${baseCss}-macos`, 'p-4', 'text-center']" @submit.prevent="accept">
      <!-- the icon's size is in em (inline), so the wrapper sets it -->
      <span v-if="typeIcon" :class="[`${baseCss}-macos-icon`, 'block', 'mb-3']">
        <bc-icon :name="typeIcon" :provider="iconProvider" :size="1" />
      </span>
      <h2 :class="[`${baseCss}-macos-title`, 'text-base', 'font-bold', 'm-0']" v-text="macosTitle" />
      <p v-if="macosMessage" :class="[`${baseCss}-message`, `${baseCss}-macos-message`, 'text-sm', 'mt-2', 'mb-0']" v-text="macosMessage" />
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
        validate-on="submit"
        :class="['mt-3', 'text-left']" />
      <!-- the default button first: the row is reversed (it goes right) and wraps with it on top -->
      <div :class="[`${baseCss}-macos-actions`, 'flex', 'gap-2', 'mt-4']">
        <bc-btn ref="confirmButton" type="submit" :color="dialogColor" :class="[`${baseCss}-macos-button`]">{{ confirmLabel }}</bc-btn>
        <bc-btn v-if="!isAlert" variant="ghost" :class="[`${baseCss}-macos-button`, `${baseCss}-macos-cancel`]" @click="cancel">{{ cancelLabel }}</bc-btn>
      </div>
    </form>
    <form v-else-if="current" :class="[baseCss, 'p-3']" @submit.prevent="accept">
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
        <bc-btn v-if="!isAlert" variant="ghost" @click="cancel">{{ cancelLabel }}</bc-btn>
        <bc-btn ref="confirmButton" type="submit" :color="dialogColor">{{ confirmLabel }}</bc-btn>
      </div>
    </form>
  </bc-dialog-box>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'
import BcIcon from '../icon/icon.vue'
import BcTextField from '../text-field/text-field.vue'

const DEFAULT_LABELS = {
  cancel: 'Cancel',
  confirm: 'OK',
  // the dialog's name for screen readers when a call gives no title
  alertTitle: 'Alert',
  confirmTitle: 'Confirm',
  promptTitle: 'Enter a value'
}
// the big icon of the macos appearance, by call type (mdi names)
const DEFAULT_ICONS = {
  alert: 'alert-circle-outline',
  confirm: 'help-circle-outline',
  prompt: 'pencil-circle-outline'
}
const APPEARANCES = [
  'default',
  'macos'
]
// macOS alerts are narrow: two short buttons side by side
const MACOS_WIDTH = '300px'
// the time the dialog box takes to close, before the next queued dialog opens
const CLOSE_DELAY = 200

// the dialog of this.$bcq.alert(), confirm() and prompt(): one instance in the app (e.g. in App.vue) answers every
// call, one at a time (later calls wait in a queue); the call's Promise gets nothing (alert), true/false, or the
// text/null
export default {
  name: 'BcConfirmDialog',
  components: {
    BcBtn,
    BcDialogBox,
    BcIcon,
    BcTextField
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('confirm-dialog'),
      id: `bc-confirm-dialog-${this.uuid()}`,
      MACOS_WIDTH,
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
    isAlert () {
      return !!this.current && this.current.type === 'alert'
    },
    // a call's own appearance wins over the prop
    currentAppearance () {
      const appearance = (this.current && this.current.appearance) || this.appearance
      return APPEARANCES.includes(appearance) ? appearance : 'default'
    },
    isMacos () {
      return this.currentAppearance === 'macos'
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentIcons () {
      return {
        ...DEFAULT_ICONS,
        ...this.icons
      }
    },
    // the call's icon, else its type's; icon: false (or '') shows none
    typeIcon () {
      if (!this.current) {
        return null
      }
      const icon = this.current.icon
      if (icon !== undefined && icon !== null) {
        return icon || null
      }
      return this.currentIcons[this.current.type] || null
    },
    dialogTitle () {
      if (!this.current) {
        return undefined
      }
      return this.current.title || this.currentLabels[`${this.current.type}Title`] || this.currentLabels.confirmTitle
    },
    // as on macOS: the bold line is the title, else the message (which then isn't repeated below it)
    macosTitle () {
      return this.current ? (this.current.title || this.current.message || this.dialogTitle) : ''
    },
    macosMessage () {
      return this.current && this.current.title ? this.current.message : null
    },
    confirmLabel () {
      return (this.current && this.current.confirmLabel) || this.currentLabels.confirm
    },
    cancelLabel () {
      return (this.current && this.current.cancelLabel) || this.currentLabels.cancel
    },
    dialogColor () {
      return (this.current && this.current.color) || this.color
    },
    // the big icon in the solid shade of the dialog's color, per theme
    macosStyle () {
      const color = this.dialogColor
      return {
        '--bc-confirm-dialog-accent-light': `var(--bg-${color}-solid)`,
        '--bc-confirm-dialog-accent-dark': `var(--bg-${color}-solid-dark)`
      }
    }
  },
  props: {
    appearance: {
      type: String,
      default: 'default'
    },
    color: {
      type: String,
      default: 'primary'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    icons: {
      type: Object,
      default () {
        return {}
      }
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
    // { type: 'alert' | 'confirm' | 'prompt', resolve, title, message, ... } from $bcq.alert()/confirm()/prompt()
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
    // an alert has nothing to answer: its Promise resolves without a value however it closes
    cancelValue (call) {
      if (call.type === 'alert') {
        return undefined
      }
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
        this.close(call.type === 'alert' ? undefined : true)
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
<style>
/* the macos appearance: a narrow, translucent panel with large corners */
.bc-dialog-box.bc-confirm-dialog-box-macos > .bc-card
{
  border-radius: 26px;
  background: rgba(246, 246, 246, .82);
  backdrop-filter: blur(40px) saturate(180%);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  box-shadow: 0 0 0 .5px rgba(0, 0, 0, .14), inset 0 1px 0 rgba(255, 255, 255, .6), 0 24px 64px rgba(0, 0, 0, .3);
}

.bc-app-theme-dark .bc-dialog-box.bc-confirm-dialog-box-macos > .bc-card
{
  background: rgba(44, 44, 46, .78);
  box-shadow: 0 0 0 .5px rgba(0, 0, 0, .6), inset 0 0 0 .5px rgba(255, 255, 255, .14), 0 24px 64px rgba(0, 0, 0, .55);
}

.bc-confirm-dialog-macos .bc-confirm-dialog-macos-icon
{
  font-size: 64px;
  line-height: 1;
  color: var(--bc-confirm-dialog-accent-light);
}

.bc-app-theme-dark .bc-confirm-dialog-macos .bc-confirm-dialog-macos-icon
{
  color: var(--bc-confirm-dialog-accent-dark);
}

.bc-confirm-dialog-macos .bc-confirm-dialog-macos-title,
.bc-confirm-dialog-macos .bc-confirm-dialog-macos-message
{
  overflow-wrap: anywhere;
}

.bc-confirm-dialog-macos .bc-confirm-dialog-macos-message
{
  opacity: .85;
}

/* side by side and equally wide, the default button on the right; stacked, the default one on top, once a label
   needs more than half the width */
.bc-confirm-dialog-macos .bc-confirm-dialog-macos-actions
{
  flex-direction: row-reverse;
  flex-wrap: wrap;
}

.bc-confirm-dialog-macos .bc-confirm-dialog-macos-button
{
  flex: 1 0 auto;
  min-width: calc(50% - .25rem);
}

.bc-confirm-dialog-macos .bc-confirm-dialog-macos-cancel
{
  background: rgba(0, 0, 0, .07);
  color: inherit;
}

.bc-app-theme-dark .bc-confirm-dialog-macos .bc-confirm-dialog-macos-cancel
{
  background: rgba(255, 255, 255, .12);
}
</style>
