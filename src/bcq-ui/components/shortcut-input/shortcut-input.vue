<template>
  <!-- a field recording a key combination: click (or Enter/Space) and press the keys; the value is in the command palette's notation (mod+shift+k) -->
  <div :class="componentCssClasses" :inert="inert" :style="{ width }" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="labelCssClasses" />
    <div :class="wrapperCssClasses">
      <button
        ref="field"
        type="button"
        :disabled="disabled"
        :aria-labelledby="label ? `${id}-label` : null"
        :aria-label="label ? null : currentLabels.field"
        :aria-describedby="describedBy"
        :aria-invalid="isInvalid ? 'true' : null"
        :aria-required="isRequired ? 'true' : null"
        :aria-pressed="recording ? 'true' : 'false'"
        :class="fieldCssClasses"
        @click="onClick"
        @keydown="onKeyDown"
        @keyup="onKeyUp"
        @blur="cancel">
        <span v-if="shownKeys.length" :class="['flex', 'flex-row', 'flex-wrap', 'align-items-center']">
          <bc-kbd
            v-for="(key, index) in shownKeys"
            :key="index"
            :value="key"
            :color="color"
            :variant="kbdVariant"
            :size="size"
            :padding="['px-1']"
            :class="[`${baseCss}-kbd`, index ? 'ml-1' : null]" />
          <span v-if="recording" :class="[`${baseCss}-placeholder`, 'ml-2', 'opacity-60']">{{ currentLabels.more }}</span>
        </span>
        <span v-else :class="[`${baseCss}-placeholder`, 'opacity-60']">{{ recording ? currentLabels.recording : currentPlaceholder }}</span>
      </button>
      <button
        v-if="clearable && currentValue && !recording && !disabled && !readonly"
        type="button"
        :title="currentLabels.clear"
        :aria-label="currentLabels.clear"
        :class="[`${baseCss}-clear`, 'cursor-pointer', 'p-1']"
        @click="clear">
        <bc-icon :name="iconClear" :provider="iconProvider" />
      </button>
    </div>
    <!-- what screen readers hear: the shortcut in words, or the recording state -->
    <span :id="`${id}-status`" aria-live="polite" :class="['sr-only']">{{ statusText }}</span>
    <!-- the value in a native form submit -->
    <input v-if="name" type="hidden" :name="name" :value="currentValue || ''">
    <bc-text-field-label v-if="currentHint" :id="`${id}-hint`" :text="currentHint" :class="hintCssClasses" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { isMacPlatform, shortcutKeys } from '../command-palette/search.js'
import BcIcon from '../icon/icon.vue'
import BcKbd from '../kbd/kbd.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  clear: 'Clear shortcut',
  empty: 'Not set',
  field: 'Keyboard shortcut',
  more: '…',
  needsModifier: 'Add Ctrl, Alt or ⌘',
  placeholder: 'Click to record',
  recording: 'Press the keys…',
  recordingStatus: 'Recording. Press the keys, Escape to cancel.'
}

const MODIFIER_KEYS = ['Control', 'Meta', 'Alt', 'Shift', 'AltGraph', 'CapsLock', 'OS', 'Fn', 'Hyper', 'Super']

// keys whose name the Shift or Alt key would change: their unshifted character, from the physical key
const PUNCTUATION = {
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: '\'',
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/'
}

// keys that work without a modifier also with require-modifier (function keys)
const FUNCTION_KEY = /^f([1-9]|1[0-9]|2[0-4])$/

// the key's name in the notation: letters and digits by their physical key (Alt and Shift change their names)
const keyName = $event => {
  const code = $event.code || ''
  if (/^Key[A-Z]$/.test(code)) {
    return code.slice(3).toLowerCase()
  }
  if (/^Digit[0-9]$/.test(code)) {
    return code.slice(5)
  }
  if (PUNCTUATION[code]) {
    return PUNCTUATION[code]
  }
  if ($event.key === ' ') {
    return 'space'
  }
  return ($event.key || '').toLowerCase()
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcShortcutInput',
  components: {
    BcIcon,
    BcKbd,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // a recorded shortcut is a choice: the rules are checked again on every change
  validatesOnChange: true,
  data () {
    return {
      id: `bc-shortcut-input-${this.uuid()}`,
      baseCss: this.componentBaseCss('shortcut-input'),
      // the value prop; updated on emitting, so the field also works without v-model:value
      currentValue: this.value || null,
      recording: false,
      // the modifiers held while recording, shown as they are pressed
      held: [],
      // a short note while recording (a key without the modifier require-modifier asks for)
      notice: '',
      // the key that ended a recording: its keyup must not click the button again (Space clicks on keyup)
      finishedCode: null
    }
  },
  emits: [
    'change',
    'record',
    'update:value'
  ],
  watch: {
    value (value) {
      this.currentValue = value || null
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
    currentPlaceholder () {
      return this.placeholder || (this.readonly ? this.currentLabels.empty : this.currentLabels.placeholder)
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        this.disabled && !this.inert ? 'disabled' : null,
        `text-${this.size}`
      ]
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        'mb-1',
        'px-1',
        'text-left',
        'select-none',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-hint`,
        'mt-1',
        'px-1',
        'text-left',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    wrapperCssClasses () {
      return [
        `${this.baseCss}-wrapper`,
        `border-${this.borderWidth}`,
        `border-round-${this.roundness}`,
        this.recording ? `${this.baseCss}-recording` : null,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        'flex',
        'flex-row',
        'align-items-center'
      ]
    },
    fieldCssClasses () {
      return [
        `${this.baseCss}-field`,
        'flex-grow-1',
        'flex',
        'flex-row',
        'align-items-center',
        'text-left',
        'p-1',
        this.readonly || this.disabled ? null : 'cursor-pointer'
      ]
    },
    kbdVariant () {
      return this.recording ? 'outline' : this.variant
    },
    // while recording the held modifiers, else the value's keys
    shownKeys () {
      if (this.recording) {
        return this.held.length ? shortcutKeys(this.held.join('+')) : []
      }
      return shortcutKeys(this.currentValue)
    },
    // the shortcut in words, for screen readers (⌘ and ⇧ would be read as symbols)
    spokenValue () {
      if (!this.currentValue) {
        return this.currentLabels.empty
      }
      const mac = isMacPlatform()
      const words = {
        mod: mac ? 'Command' : 'Control',
        meta: mac ? 'Command' : 'Windows',
        ctrl: 'Control',
        alt: mac ? 'Option' : 'Alt',
        shift: 'Shift'
      }
      return this.currentValue.split('+').map(part => words[part] || shortcutKeys(part)[0] || part).join(' ')
    },
    statusText () {
      if (this.recording) {
        return this.notice || this.currentLabels.recordingStatus
      }
      return this.spokenValue
    },
    describedBy () {
      return [`${this.id}-status`, this.currentHint ? `${this.id}-hint` : null].filter(id => id).join(' ')
    },
    // a notice while recording (it is also announced) comes before the hint and the rule message
    currentHint () {
      return this.recording && this.notice ? this.notice : this.shownHint
    },
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    clearable: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'secondary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    iconClear: {
      type: String,
      default: 'close'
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
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    // shortcuts need Ctrl, Alt or ⌘ (function keys excepted), so a plain key never takes typing away
    requireModifier: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: 'sm'
    },
    // ⌘ on macOS and Ctrl elsewhere are written as mod, so one value works on both
    useMod: {
      type: Boolean,
      default: true
    },
    value: {
      type: String
    },
    variant: {
      type: String,
      default: 'soft'
    },
    width: {
      type: String
    }
  },
  methods: {
    onClick () {
      if (this.readonly) {
        return
      }
      if (this.recording) {
        this.cancel()
        return
      }
      this.start()
    },
    // public: starts recording (focusing the field)
    start () {
      if (this.disabled || this.readonly || this.inert) {
        return
      }
      if (document.activeElement !== this.$refs.field) {
        this.$refs.field.focus()
      }
      this.recording = true
      this.held = []
      this.notice = ''
      this.$emit('record', true)
    },
    // public: stops recording, keeping the value
    cancel () {
      if (!this.recording) {
        return
      }
      this.recording = false
      this.held = []
      this.notice = ''
      this.$emit('record', false)
    },
    // public: empties the value
    clear () {
      this.cancel()
      this.setValue(null)
      this.focus()
    },
    // public: focuses the field
    focus () {
      if (this.$refs.field) {
        this.$refs.field.focus()
      }
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    setValue (value) {
      if (value === this.currentValue) {
        return
      }
      this.currentValue = value
      this.$emit('update:value', value)
      this.$emit('change', value)
    },
    // the modifiers of an event in the notation's order
    modifiersOf ($event) {
      const mac = isMacPlatform()
      const parts = []
      if (this.useMod && (mac ? $event.metaKey : $event.ctrlKey)) {
        parts.push('mod')
      }
      if ($event.ctrlKey && !(this.useMod && !mac)) {
        parts.push('ctrl')
      }
      if ($event.metaKey && !(this.useMod && mac)) {
        parts.push('meta')
      }
      if ($event.altKey) {
        parts.push('alt')
      }
      if ($event.shiftKey) {
        parts.push('shift')
      }
      return parts
    },
    onKeyDown ($event) {
      if (!this.recording) {
        return
      }
      const plain = !$event.ctrlKey && !$event.metaKey && !$event.altKey && !$event.shiftKey
      // Tab leaves the field as usual
      if ($event.key === 'Tab' && plain) {
        this.cancel()
        return
      }
      // the keys are the field's while recording: no page shortcut, no scrolling, no button click
      $event.preventDefault()
      $event.stopPropagation()
      if ($event.key === 'Escape' && plain) {
        this.cancel()
        return
      }
      if (($event.key === 'Backspace' || $event.key === 'Delete') && plain) {
        if (this.clearable) {
          this.finishedCode = $event.code
          this.cancel()
          this.setValue(null)
        }
        return
      }
      const modifiers = this.modifiersOf($event)
      if (MODIFIER_KEYS.includes($event.key)) {
        this.held = modifiers
        return
      }
      const key = keyName($event)
      if (!key) {
        return
      }
      const hasModifier = $event.ctrlKey || $event.metaKey || $event.altKey
      if (this.requireModifier && !hasModifier && !FUNCTION_KEY.test(key)) {
        this.notice = this.currentLabels.needsModifier
        return
      }
      this.finishedCode = $event.code
      this.cancel()
      this.setValue([...modifiers, key].join('+'))
    },
    onKeyUp ($event) {
      // the keyup of the key that ended a recording (Space would click the button and start again)
      if (this.finishedCode && $event.code === this.finishedCode) {
        $event.preventDefault()
        this.finishedCode = null
        return
      }
      if (this.recording) {
        $event.preventDefault()
        if (MODIFIER_KEYS.includes($event.key)) {
          this.held = this.modifiersOf($event)
        }
      }
    },
    // the focus left the whole field
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    }
  }
}
</script>
<style>
.bc-shortcut-input .bc-shortcut-input-wrapper
{
  border-style: solid;
  border-color: var(--text-field-color-light);
  color: var(--text-field-color-light);
  min-height: 2.25em;
  transition: box-shadow 0.15s ease;
}

.bc-app-theme-dark .bc-shortcut-input .bc-shortcut-input-wrapper
{
  border-color: var(--text-field-color-dark);
  color: var(--text-field-color-dark);
}

/* the field is a reset button filling the box; the focus ring goes around the box */
.bc-shortcut-input .bc-shortcut-input-field
{
  min-height: 2.25em;
  min-width: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  outline: none;
}

.bc-shortcut-input .bc-shortcut-input-wrapper:has(.bc-shortcut-input-field:focus-visible),
.bc-shortcut-input .bc-shortcut-input-wrapper.bc-shortcut-input-recording
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-shortcut-input .bc-shortcut-input-clear
{
  border: 0;
  background: none;
  color: inherit;
  opacity: 0.6;
  line-height: 1;
}

.bc-shortcut-input .bc-shortcut-input-clear:hover,
.bc-shortcut-input .bc-shortcut-input-clear:focus-visible
{
  opacity: 1;
}

.bc-shortcut-input .bc-shortcut-input-clear:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
  border-radius: 4px;
}

/* bc-kbd is square (an inline aspect-ratio): keys such as Ctrl or Esc need their width */
.bc-shortcut-input .bc-shortcut-input-kbd
{
  aspect-ratio: auto !important;
  min-width: 1.8em;
  font-size: 1em;
  line-height: 1.5;
}

.bc-shortcut-input .bc-shortcut-input-wrapper.bc-shortcut-input-invalid,
.bc-shortcut-input .bc-shortcut-input-invalid-text
{
  border-color: var(--text-field-color-error);
  color: var(--text-field-color-error);
}
</style>
