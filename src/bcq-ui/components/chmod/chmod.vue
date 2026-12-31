<template>
  <div
    role="group"
    :aria-labelledby="label ? `${id}-label` : null"
    :aria-describedby="shownHint ? `${id}-hint` : null"
    :class="componentCssClasses"
    :inert="inert"
    @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'mb-1', 'text-left']" />
    <table :class="[`${baseCss}-table`]">
      <!-- the special bits are a part of their own, as they have other columns -->
      <tbody v-for="part in parts" :key="part.name">
        <tr>
          <td v-if="part.special" />
          <th v-else scope="col"><span :class="['sr-only']">{{ currentLabels.who }}</span></th>
          <th v-for="column in part.columns" :key="column" scope="col" :class="[`${baseCss}-column`, 'px-2', 'py-1', 'font-normal', 'text-center']">{{ currentLabels[column] }}</th>
          <td v-if="part.special" />
          <th v-else scope="col"><span :class="['sr-only']">{{ currentLabels.octal }}</span></th>
        </tr>
        <tr v-for="row in part.rows" :key="row.name" :class="[`${baseCss}-row`]">
          <th scope="row" :class="['p-1', 'pr-2', 'font-semibold', 'text-left']">{{ currentLabels[row.name] }}</th>
          <td v-for="cell in row.cells" :key="cell.name" :class="[`${baseCss}-cell`, 'p-1', 'text-center']">
            <template v-if="readonly">
              <bc-icon :name="isSet(cell.bit) ? iconAllowed : iconDenied" :provider="iconProvider" :class="[isSet(cell.bit) ? null : 'opacity-40']" />
              <span :class="['sr-only']">{{ isSet(cell.bit) ? currentLabels.allowed : currentLabels.denied }}</span>
            </template>
            <!-- the controls' own labels are only for screen readers: the table's headers show them -->
            <bc-switcher
              v-else-if="control === 'switcher'"
              :label="cell.label"
              :checked="isSet(cell.bit)"
              :disabled="disabled"
              :block="false"
              @update:checked="toggle(cell.bit)" />
            <bc-checkbox
              v-else
              :label="cell.label"
              :checked="isSet(cell.bit)"
              :disabled="disabled"
              :block="false"
              :size="size"
              :icon-checked="iconChecked"
              :icon-unchecked="iconUnchecked"
              :icon-provider="iconProvider"
              @update:checked="toggle(cell.bit)" />
          </td>
          <td :class="[`${baseCss}-digit`, 'p-1', 'pl-2', 'text-center', 'font-semibold']">{{ mode === null ? '–' : (mode >> row.shift) & 7 }}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="showOctal || showSymbolic" :class="[`${baseCss}-texts`, showOctal && !readonly ? `${baseCss}-with-field` : null, 'mt-2', 'flex', 'flex-wrap', 'align-items-center', 'gap-3']">
      <template v-if="showOctal">
        <code v-if="readonly" :aria-label="`${currentLabels.octal}: ${octalText}`" role="img" :class="[`${baseCss}-text`]">{{ octalText || '–' }}</code>
        <bc-text-field
          v-else
          :value="draft === null ? octalText : draft"
          :label="currentLabels.octal"
          :error="isDraftInvalid"
          :disabled="disabled"
          :size="size"
          :spellcheck="false"
          autocomplete="off"
          width="7rem"
          @update:value="onDraft"
          @focusout="onDraftEnd" />
      </template>
      <code v-if="showSymbolic" :aria-label="`${currentLabels.symbolic}: ${symbolicText}`" role="img" :class="[`${baseCss}-text`, `${baseCss}-symbolic`]">{{ symbolicText || '–' }}</code>
    </div>
    <div v-if="command" :class="[`${baseCss}-command`, 'mt-2', 'flex', 'align-items-center', 'gap-2']">
      <code :class="[`${baseCss}-text`, 'flex-1']">{{ command }}</code>
      <bc-copy-btn :text="command" :labels="{ copy: currentLabels.copy }" :size="size" :disabled="disabled" variant="ghost" />
    </div>
    <!-- the value in a native form submit -->
    <input v-if="name" type="hidden" :name="name" :value="octalText" :disabled="disabled">
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'mt-1', 'text-left']" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcCopyBtn from '../copy-btn/copy-btn.vue'
import BcIcon from '../icon/icon.vue'
import BcSwitcher from '../switcher/switcher.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'
import { parseMode, shellArgument, toOctal, toSymbolic } from './mode.js'

const DEFAULT_LABELS = {
  who: 'Who',
  owner: 'Owner',
  group: 'Group',
  others: 'Others',
  read: 'Read',
  write: 'Write',
  execute: 'Execute',
  special: 'Special',
  setuid: 'setuid',
  setgid: 'setgid',
  sticky: 'sticky',
  octal: 'Octal',
  symbolic: 'Symbolic',
  // read by screen readers in the read-only table
  allowed: 'yes',
  denied: 'no',
  copy: 'Copy command'
}

// each row is an octal digit, its columns the digit's bits (4, 2, 1)
const CLASSES = [
  { name: 'owner', shift: 6 },
  { name: 'group', shift: 3 },
  { name: 'others', shift: 0 }
]
const PERMISSIONS = ['read', 'write', 'execute']
const SPECIAL_BITS = ['setuid', 'setgid', 'sticky']

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcChmod',
  components: {
    BcCheckbox,
    BcCopyBtn,
    BcIcon,
    BcSwitcher,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (a complete choice), not only on leaving the field
  validatesOnChange: true,
  data () {
    return {
      id: `bc-chmod-${this.uuid()}`,
      baseCss: this.componentBaseCss('chmod'),
      // mirrors v-model:value, as a number; null without a (valid) mode
      mode: parseMode(this.value),
      // the octal field's text while it is typed in, null otherwise
      draft: null
    }
  },
  emits: [
    'update:value'
  ],
  watch: {
    value (value) {
      this.mode = parseMode(value)
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.octalText
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        this.disabled && !this.inert ? `${this.baseCss}-disabled` : null,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        this.makeFontSize(this.size),
        'max-w-full',
        'text-left'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    parts () {
      const part = (name, columns, rows) => ({
        name,
        columns,
        special: name === 'special',
        rows: rows.map(row => ({
          ...row,
          cells: columns.map((column, index) => ({
            name: column,
            bit: (4 >> index) << row.shift,
            label: `${this.currentLabels[row.name]}: ${this.currentLabels[column]}`
          }))
        }))
      })
      return [
        part('permissions', PERMISSIONS, CLASSES),
        this.special ? part('special', SPECIAL_BITS, [{ name: 'special', shift: 9 }]) : null
      ].filter(Boolean)
    },
    octalText () {
      return this.mode === null ? '' : toOctal(this.mode)
    },
    symbolicText () {
      return this.mode === null ? '' : toSymbolic(this.mode)
    },
    // text that can't become a mode by typing on
    isDraftInvalid () {
      return Boolean(this.draft) && !/^[0-7]{0,4}$/.test(this.draft) && parseMode(this.draft) === null
    },
    command () {
      return this.fileName && this.mode !== null ? `chmod ${this.octalText} ${shellArgument(this.fileName)}` : null
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    control: {
      type: String,
      default: 'checkbox',
      validator: value => {
        return [
          'checkbox',
          'switcher'
        ].includes(value)
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    fileName: {
      type: String
    },
    hint: {
      type: String
    },
    iconAllowed: {
      type: String,
      default: 'check'
    },
    iconChecked: {
      type: String,
      default: 'checkbox-marked-outline'
    },
    iconDenied: {
      type: String,
      default: 'minus'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconUnchecked: {
      type: String,
      default: 'checkbox-blank-outline'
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
    name: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    showOctal: {
      type: Boolean,
      default: true
    },
    showSymbolic: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    special: {
      type: Boolean,
      default: false
    },
    value: {
      type: [String, Number],
      default: ''
    }
  },
  methods: {
    isSet (bit) {
      return Boolean(this.mode & bit)
    },
    setMode (mode) {
      if (mode === this.mode) {
        return
      }
      this.mode = mode
      this.$emit('update:value', this.octalText)
    },
    // special bits stay as they are, also while they aren't shown
    toggle (bit) {
      this.setMode(this.mode ^ bit)
    },
    // the octal field takes symbolic text too, e.g. pasted from ls
    onDraft (text) {
      this.draft = text || ''
      const mode = parseMode(this.draft)
      if (mode !== null) {
        this.setMode(mode)
      }
    },
    // leaving the field: an emptied one clears the value, unfinished text goes back to the current mode
    onDraftEnd () {
      if (this.draft === '') {
        this.setMode(null)
      }
      this.draft = null
    },
    // the focus left the component (not only moved between its controls)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-chmod .bc-chmod-table
{
  border-collapse: collapse;
}

.bc-chmod .bc-chmod-table th,
.bc-chmod .bc-chmod-table td
{
  vertical-align: middle;
}

/* the octal field's label hangs above the row, so the symbolic text is centered on the field itself */
.bc-chmod .bc-chmod-with-field
{
  padding-top: calc(1.5em + .25rem);
}

.bc-chmod .bc-chmod-texts .bc-text-field
{
  position: relative;
}

.bc-chmod .bc-chmod-texts .bc-text-field-label.bc-text-field-label
{
  position: absolute;
  bottom: 100%;
  left: 0;
}

.bc-chmod .bc-chmod-row
{
  border-top: 1px solid color-mix(in srgb, currentColor 15%, transparent);
}

.bc-chmod .bc-chmod-column
{
  min-width: 3.5rem;
}

.bc-chmod .bc-chmod-digit,
.bc-chmod .bc-chmod-text
{
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.bc-chmod .bc-chmod-text
{
  overflow-wrap: anywhere;
}

/* the controls' labels name them for screen readers; the table's headers are what is seen */
.bc-chmod .bc-chmod-cell .bc-checkbox .bc-table-layout-cell:not(.bc-checkbox-icon-cell),
.bc-chmod .bc-chmod-cell .bc-switcher [id$="-label"]
{
  display: none;
}

/* the controls dim themselves */
.bc-chmod.bc-chmod-disabled th,
.bc-chmod.bc-chmod-disabled .bc-chmod-digit,
.bc-chmod.bc-chmod-disabled .bc-chmod-text
{
  opacity: .5;
}

.bc-chmod.bc-chmod-invalid .bc-checkbox-icon-cell,
.bc-chmod.bc-chmod-invalid .bc-chmod-hint
{
  color: var(--text-field-color-error);
}
</style>
