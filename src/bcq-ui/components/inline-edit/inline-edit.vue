<template>
  <div v-bind="$attrs" :aria-label="null" :class="componentCssClasses" :inert="inert" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :text="label" :class="['mb-1', 'text-left']" />
    <div v-if="currentEditing" :class="[`${baseCss}-editor`, 'flex']" @keydown.esc="onEscape">
      <div :class="[`${baseCss}-field`]">
        <slot name="editor" :value="draft" :update="setDraft" :save="commit" :cancel="cancel" :invalid="hasError" :saving="saving">
          <bc-text-field
            :value="draft"
            :type="type"
            :multiline="multiline"
            :auto-resize="multiline"
            :max-length="maxLength"
            :placeholder="placeholder"
            :name="name"
            :size="size"
            :error="hasError"
            :hint="message"
            :inert="saving"
            autocomplete="off"
            @update:value="setDraft"
            @keydown="onKeyDown" />
        </slot>
      </div>
      <!-- mousedown.prevent: the field keeps the focus, so leaving it doesn't save before cancel is clicked -->
      <div v-if="actions" :class="[`${baseCss}-actions`, 'flex']" @mousedown.prevent>
        <bc-btn :icon="iconSave" :icon-provider="iconProvider" :color="color" :size="size" :loading="saving" :title="currentLabels.save" :aria-label="currentLabels.save" elevation="none" @click="commit()" />
        <bc-btn :icon="iconCancel" :icon-provider="iconProvider" :color="color" :size="size" :disabled="saving" :title="currentLabels.cancel" :aria-label="currentLabels.cancel" variant="ghost" elevation="none" @click="cancel()" />
      </div>
    </div>
    <button
      v-else
      ref="display"
      type="button"
      :disabled="disabled"
      :aria-label="displayLabel()"
      :aria-describedby="message !== null ? `${id}-message` : null"
      :class="displayCssClasses"
      @click="edit()">
      <span :class="[`${baseCss}-value`, isEmpty ? 'opacity-50' : null]">
        <slot :value="value" :empty="isEmpty">{{ displayText }}</slot>
      </span>
      <bc-icon :name="icon" :provider="iconProvider" :class="[`${baseCss}-icon`]" />
    </button>
    <!-- the built-in field shows the message itself -->
    <bc-text-field-label v-if="message !== null && !(currentEditing && !$slots.editor)" :id="`${id}-message`" :text="message" :class="[`${baseCss}-message`, 'px-1', 'text-left']" />
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcBtn from '../btn/btn.vue'
import BcIcon from '../icon/icon.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  edit: 'Edit',
  empty: 'Empty',
  save: 'Save',
  cancel: 'Cancel',
  saved: 'Saved',
  failed: 'Saving failed, please try again'
}

const FOCUSABLE = 'input, textarea, select, [contenteditable="true"], button, [tabindex="0"]'

export default {
  name: 'BcInlineEdit',
  components: {
    BcBtn,
    BcIcon,
    BcTextField,
    BcTextFieldLabel
  },
  // aria-label names the button and the field, not the element around them
  inheritAttrs: false,
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-inline-edit-${this.uuid()}`,
      baseCss: this.componentBaseCss('inline-edit'),
      currentEditing: false,
      // the value being edited; the value prop only changes once it is saved
      draft: null,
      // the save function is running, and the message of its last failure
      saving: false,
      saveError: null,
      announcement: ''
    }
  },
  emits: [
    'cancel',
    'update:editing',
    'update:value'
  ],
  watch: {
    editing (editing) {
      if (editing !== this.currentEditing) {
        if (editing) {
          this.edit()
        } else {
          this.cancel()
        }
      }
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentEditing ? this.draft : this.value
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isEmpty () {
      return this.value === undefined || this.value === null || this.value === ''
    },
    displayText () {
      return this.isEmpty ? this.placeholder || this.currentLabels.empty : String(this.value)
    },
    hasError () {
      return this.saveError !== null || this.isInvalid
    },
    message () {
      const message = this.saveError !== null ? this.saveError : this.shownHint
      return message === undefined || message === '' ? null : message
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.hasError ? `${this.baseCss}-invalid` : null,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.size)
      ]
    },
    displayCssClasses () {
      return [
        `${this.baseCss}-display`,
        this.multiline ? `${this.baseCss}-display-multiline` : null,
        this.makeFontWeight(this.fontWeight),
        'flex',
        'w-full',
        'text-left',
        'cursor-pointer'
      ]
    }
  },
  props: {
    actions: {
      type: Boolean,
      default: true
    },
    // what leaving the built-in field does
    blurAction: {
      type: String,
      default: 'save',
      validator: value => {
        return [
          'save',
          'cancel',
          'stay'
        ].includes(value)
      }
    },
    block: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    editing: {
      type: Boolean,
      default: false
    },
    fontWeight: {
      type: String,
      default: 'normal'
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: 'pencil-outline'
    },
    iconCancel: {
      type: String,
      default: 'close'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSave: {
      type: String,
      default: 'check'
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
    maxLength: {
      type: Number
    },
    multiline: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    // (value, previous) => Promise: saves first, e.g. on a server; the value is only updated once it resolves
    save: {
      type: Function
    },
    size: {
      type: String,
      default: 'sm'
    },
    type: {
      type: String,
      default: 'text'
    },
    value: {
      type: [
        String,
        Number,
        Array,
        Object
      ]
    }
  },
  mounted () {
    if (this.editing) {
      this.edit()
    }
  },
  methods: {
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    focus () {
      const element = this.currentEditing ? this.$el.querySelector(`.${this.baseCss}-field`).querySelector(FOCUSABLE) : this.$refs.display
      if (element) {
        element.focus()
      }
    },
    edit () {
      if (this.disabled || this.inert || this.currentEditing) {
        return
      }
      this.draft = this.value
      this.announcement = ''
      this.setEditing(true)
      this.$nextTick(() => {
        const input = this.$slots.editor ? null : this.$el.querySelector('input, textarea')
        if (input) {
          input.setAttribute('aria-label', this.fieldName() || this.currentLabels.edit)
        }
        this.focus()
        if (input) {
          input.select()
        }
      })
    },
    setEditing (editing) {
      this.currentEditing = editing
      this.$emit('update:editing', editing)
    },
    setDraft (value) {
      // a number field gives back numbers (null when empty), its input has text
      this.draft = this.type === 'number' && typeof value === 'string' && !this.$slots.editor ? (value === '' ? null : Number(value)) : value
      this.saveError = null
    },
    // "Edit Name: Ada Novak"
    displayLabel () {
      const name = this.fieldName()
      const text = this.$slots.default && !this.isEmpty ? '' : this.displayText
      // the default slot's own text can't be read here: without a name, the button is named by its content
      if (this.$slots.default && !this.isEmpty && !name) {
        return null
      }
      return [[this.currentLabels.edit, name].filter(Boolean).join(' '), text].filter(Boolean).join(': ')
    },
    // the label or aria-label ($attrs isn't reactive: a method)
    fieldName () {
      return this.label || this.$attrs['aria-label'] || ''
    },
    // the editor slot may pass a value along: a choice (e.g. in a dropdown) saved at once. Resolves to whether it was saved
    commit (...args) {
      if (!this.currentEditing || this.saving) {
        return Promise.resolve(false)
      }
      if (args.length) {
        this.setDraft(args[0])
      }
      const value = this.draft
      const previous = this.value
      if (value === previous || (this.isEmpty && (value === '' || value === null))) {
        this.close()
        return Promise.resolve(true)
      }
      this.saving = true
      this.saveError = null
      // a choice in an editor's popup leaves the focus there or nowhere
      const hadFocus = this.hasFocus() || args.length > 0
      return this.validateRules().then(valid => {
        if (!valid) {
          this.saving = false
          return false
        }
        return Promise.resolve(this.save ? this.save(value, previous) : true).then(() => {
          this.saving = false
          // saved, but closed from outside meanwhile: the value still changes
          this.$emit('update:value', value)
          this.announcement = this.currentLabels.saved
          this.close(hadFocus)
          return true
        })
      }).catch(error => {
        this.saving = false
        this.saveError = (error && error.message) || this.currentLabels.failed
        return false
      }).then(saved => {
        // the field was inert while saving, which took its focus
        if (!saved && hadFocus) {
          this.$nextTick(() => this.focus())
        }
        return saved
      })
    },
    cancel () {
      if (!this.currentEditing || this.saving) {
        return
      }
      this.close()
      this.$emit('cancel')
    },
    // back to the text; the focus goes to it when it was in the field, not when the user already left
    close (hadFocus = this.hasFocus()) {
      this.saveError = null
      this.resetValidation()
      this.setEditing(false)
      if (hadFocus) {
        this.$nextTick(() => this.focus())
      }
    },
    hasFocus () {
      return this.$el.contains(document.activeElement)
    },
    // from the field, the buttons or the editor slot
    onEscape ($event) {
      if ($event.defaultPrevented || $event.isComposing) {
        return
      }
      // the first escape closes the editor's open list or calendar (bc-popover listens on the document, after this)
      if ($event.currentTarget.querySelector('[aria-expanded="true"]')) {
        return
      }
      // a dialog around it stays open
      $event.preventDefault()
      this.cancel()
    },
    onKeyDown ($event) {
      // enter also picks a suggestion of an input method (e.g. Japanese)
      if ($event.isComposing) {
        return
      }
      if ($event.key === 'Enter' && (!this.multiline || $event.ctrlKey || $event.metaKey)) {
        // a form around it isn't submitted
        $event.preventDefault()
        this.commit()
      }
    },
    // only for the built-in field: an editor's popup (a calendar, a list) may be elsewhere in the page
    onFocusOut ($event) {
      if (!this.currentEditing || this.saving || this.$slots.editor || this.blurAction === 'stay') {
        return
      }
      // the text's button, which loses the focus when the field replaces it
      if (!$event.target.closest(`.${this.baseCss}-editor`)) {
        return
      }
      // moved inside, or the whole window lost the focus
      if (($event.relatedTarget && this.$el.contains($event.relatedTarget)) || !document.hasFocus()) {
        return
      }
      if (this.blurAction === 'cancel') {
        this.cancel()
      } else {
        this.commit()
      }
    }
  }
}
</script>
<style>
.bc-inline-edit
{
  min-width: 0;
}

/* as high as the field, with the text in the same place, so nothing moves when it opens */
.bc-inline-edit .bc-inline-edit-display
{
  align-items: center;
  gap: 0.5rem;
  min-height: var(--bc-inline-edit-height, 2.0625rem);
  margin: 0;
  padding: 0.25rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
  background: none;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

.bc-inline-edit .bc-inline-edit-value
{
  min-width: 0;
  overflow-wrap: anywhere;
}

.bc-inline-edit .bc-inline-edit-display-multiline
{
  align-items: flex-start;
}

.bc-inline-edit .bc-inline-edit-display-multiline .bc-inline-edit-value
{
  white-space: pre-wrap;
}

.bc-inline-edit .bc-inline-edit-icon
{
  flex-shrink: 0;
  font-size: 1.15em;
  opacity: 0.45;
  transition: opacity 0.2s;
}

/* with a mouse the pencil only shows on the text under it */
@media (hover: hover)
{
  .bc-inline-edit .bc-inline-edit-icon
  {
    opacity: 0;
  }

  .bc-inline-edit .bc-inline-edit-display:hover
  {
    background: color-mix(in srgb, currentColor 7%, transparent);
  }
}

.bc-inline-edit .bc-inline-edit-display:hover .bc-inline-edit-icon,
.bc-inline-edit .bc-inline-edit-display:focus-visible .bc-inline-edit-icon
{
  opacity: 0.8;
}

.bc-inline-edit .bc-inline-edit-display:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-inline-edit .bc-inline-edit-editor
{
  align-items: flex-start;
  gap: 0.5rem;
}

.bc-inline-edit .bc-inline-edit-field
{
  flex: 1;
  min-width: 0;
}

.bc-inline-edit .bc-inline-edit-actions
{
  align-items: center;
  flex-shrink: 0;
  gap: 0.5rem;
  min-height: 2.0625rem;
}

.bc-inline-edit.bc-inline-edit-invalid .bc-inline-edit-message
{
  color: var(--text-field-color-error);
}
</style>
