<template>
  <bc-async-form ref="form" :form-data="currentValues" :disabled="disabled" :inert="inert" :class="componentCssClasses" @submit="onSubmit" @invalid="onInvalid" @reset="onReset">
    <component
      :is="section.legend ? 'bc-fieldset' : 'div'"
      v-for="(section, index) in shownSections"
      :key="section.key"
      v-bind="section.legend ? fieldsetProps(section) : {}"
      :class="[`${baseCss}-section`, index ? 'mt-4' : null]">
      <bc-grid :gutter="gutter">
        <bc-grid-col
          v-for="item in section.fields"
          :key="item.name"
          :xl="span(item.field, 'xl')"
          :lg="span(item.field, 'lg')"
          :md="span(item.field, 'md')"
          :sm="span(item.field, 'sm')"
          :xs="span(item.field, 'xs')"
          :data-field="item.name"
          :class="[`${baseCss}-field`]">
          <!-- a field of your own: field:<name> -->
          <slot :name="`field:${item.name}`" :field-name="item.name" :field="item.field" :value="currentValues[item.name]" :update="value => setValue(item.name, value)">
            <template v-if="item.component">
              <!-- fields without a label prop (the groups, the calendar) get one above them -->
              <bc-text-field-label v-if="item.outerLabel" :id="`${id}-${item.name}-label`" :text="item.field.label" :class="['mb-1', 'text-left']" />
              <component :is="item.component" v-bind="fieldBindings(item)">
                <template v-if="item.radios">
                  <component :is="item.radios.component" v-for="radio in item.radios.items" :key="radio.value" :value="radio.value" :label="radio.label" />
                </template>
              </component>
            </template>
          </slot>
        </bc-grid-col>
      </bc-grid>
    </component>
    <div v-if="submitButton || resetButton || $slots.actions" :class="[`${baseCss}-actions`, 'flex', 'align-items-center', 'mt-4']">
      <slot name="actions" :values="currentValues" :disabled="disabled">
        <bc-btn v-if="resetButton" type="reset" variant="soft" :disabled="disabled">{{ currentLabels.reset }}</bc-btn>
        <bc-btn v-if="submitButton" type="submit" :color="color" :disabled="disabled">{{ currentLabels.submit }}</bc-btn>
      </slot>
    </div>
  </bc-async-form>
</template>
<script>
import methods from '../../mixins/methods'
import BcAsyncForm from '../async-form/async-form.vue'
import BcBtn from '../btn/btn.vue'
import BcFieldset from '../fieldset/fieldset.vue'
import BcGrid from '../grid/grid.vue'
import BcGridCol from '../grid-col/grid-col.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  submit: 'Submit',
  reset: 'Reset'
}

// the v-model props of the form fields, in the order they are looked for in a component's emits
const MODEL_PROPS = [
  'value',
  'checked',
  'chips',
  'files',
  'selection'
]

// a field definition's own keys; every other key is passed to the field's component as a prop or attribute
const SCHEMA_KEYS = [
  'type',
  'span',
  'when',
  'default',
  'label',
  'icon',
  'inputType'
]

const BREAKPOINTS = [
  'xl',
  'lg',
  'md',
  'sm',
  'xs'
]

// what a component declares, its mixins (and extends) included: its props and the events it emits; read once each
const declarations = new WeakMap()

function names (option) {
  if (!option) {
    return []
  }
  return Array.isArray(option) ? option : Object.keys(option)
}

function declarationsOf (component) {
  if (declarations.has(component)) {
    return declarations.get(component)
  }
  const props = new Set()
  const emits = new Set()
  const collect = item => {
    if (!item || typeof item !== 'object') {
      return
    }
    names(item.props).forEach(name => props.add(name))
    names(item.emits).forEach(name => emits.add(name))
    ;(item.mixins || []).forEach(collect)
    collect(item.extends)
  }
  collect(component)
  const result = {
    props,
    model: MODEL_PROPS.find(name => emits.has(`update:${name}`)) || null
  }
  declarations.set(component, result)
  return result
}

// text-field -> BcTextField
function componentName (type) {
  return `Bc${String(type).split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('')}`
}

// what can take the focus in a field, as in bc-async-form (the named input of some fields is a hidden one)
const FOCUSABLE = 'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), [tabindex="0"], button:not([disabled])'

// whether a value counts as given: a non-empty string or list, true, a number, an object with such a value in it (the
// weekly hours have a list per day)
function isFilled (value) {
  if (Array.isArray(value)) {
    return value.length > 0
  }
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.values(value).some(isFilled)
  }
  return value !== undefined && value !== null && value !== '' && value !== false
}

// a value matches a wanted one directly or, for lists (dropdowns, groups), by containing it
function matches (value, wanted) {
  return Array.isArray(value) ? value.includes(wanted) : value === wanted
}

// a copy deep enough for reset: lists and plain objects copied, anything else (files, dates) kept
function copyValue (value) {
  if (Array.isArray(value)) {
    return value.map(copyValue)
  }
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copyValue(item)]))
  }
  return value
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use; the form
// fields come from the components prop or the app's global registration, so only the fields an app uses are bundled
export default {
  name: 'BcSchemaForm',
  components: {
    BcAsyncForm,
    BcBtn,
    BcFieldset,
    BcGrid,
    BcGridCol,
    BcTextFieldLabel
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('schema-form'),
      id: `bc-schema-form-${this.uuid()}`,
      currentValues: {},
      // the values the form started with, for reset
      initialValues: {},
      // the open state of collapsible sections, by section key (opened when one of their fields is invalid)
      expandedSections: {},
      // field types without a component, warned about once
      warned: {}
    }
  },
  emits: [
    'update:values',
    'submit',
    'invalid',
    'reset'
  ],
  watch: {
    values (value) {
      // our own object coming back through v-model: nothing to do
      if (value !== this.currentValues) {
        this.currentValues = this.makeValues(value)
      }
    },
    schema () {
      this.currentValues = this.makeValues(this.currentValues)
      // reset gives new fields their default too
      this.initialValues = this.makeValues(this.initialValues)
    }
  },
  computed: {
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    // the schema as sections: an object of sections ({ key: { legend, ..., fields } }), or one section of fields
    sections () {
      const schema = this.schema || {}
      const entries = schema.fields && typeof schema.fields === 'object' && !schema.fields.type
        ? [['default', { fields: schema.fields }]]
        : Object.entries(schema)
      return entries.filter(([, section]) => section && section.fields).map(([key, section]) => ({
        // the form's collapsible for sections with a legend; a section's own collapsible wins
        collapsible: this.collapsible && !!section.legend,
        ...section,
        key,
        fields: Object.entries(section.fields).map(([name, field]) => ({ name, field }))
      }))
    },
    // the sections with the fields shown now (when) and their components; sections without shown fields left out
    shownSections () {
      return this.sections.map(section => ({
        ...section,
        fields: section.fields.filter(({ field }) => this.isShown(field)).map(item => this.resolveItem(item))
      })).filter(section => section.fields.length)
    },
    shownNames () {
      return this.shownSections.flatMap(section => section.fields.map(item => item.name))
    }
  },
  props: {
    collapsible: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    components: {
      type: Object,
      default () {
        return {}
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    gutter: {
      type: [
        Number,
        String
      ],
      default: 2
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    resetButton: {
      type: Boolean,
      default: false
    },
    schema: {
      type: Object,
      required: true
    },
    submitButton: {
      type: Boolean,
      default: true
    },
    values: {
      type: Object,
      default () {
        return {}
      }
    },
    variant: {
      type: String,
      default: 'outline'
    }
  },
  created () {
    this.currentValues = this.makeValues(this.values)
    this.initialValues = copyValue(this.currentValues)
  },
  methods: {
    // a value for every field: the given one, else the field's default, else undefined (the field's own default)
    makeValues (given = {}) {
      const values = { ...given }
      this.sections.forEach(section => section.fields.forEach(({ name, field }) => {
        if (values[name] === undefined && field.default !== undefined) {
          values[name] = copyValue(field.default)
        }
      }))
      return values
    },
    setValue (name, value) {
      this.currentValues = { ...this.currentValues, [name]: value }
      this.$emit('update:values', this.currentValues)
    },
    // when: a function of the values, or { field, equals | in | not } (with only field: when that field is filled)
    isShown (field) {
      const when = field.when
      if (!when) {
        return true
      }
      if (typeof when === 'function') {
        return !!when(this.currentValues)
      }
      const value = this.currentValues[when.field]
      if ('equals' in when) {
        return matches(value, when.equals)
      }
      if ('in' in when) {
        return (when.in || []).some(wanted => matches(value, wanted))
      }
      if ('not' in when) {
        return !matches(value, when.not)
      }
      return isFilled(value)
    },
    // the field's component: a component object as type, else from the components prop (BcTextField or text-field),
    // else registered on the app
    resolveComponent (type) {
      if (type && typeof type === 'object') {
        return type
      }
      const name = componentName(type)
      const appComponents = (this.$.appContext && this.$.appContext.components) || {}
      const component = this.components[name] || this.components[type] || appComponents[name] || null
      if (!component && type && !this.warned[type]) {
        this.warned[type] = true
        console.warn(`[bc-schema-form] no component for the field type "${type}": pass ${name} in the components prop or register it on the app`)
      }
      return component
    },
    resolveItem ({ name, field }) {
      const component = this.resolveComponent(field.type || 'text-field')
      if (!component) {
        return { name, field, component: null }
      }
      const declared = declarationsOf(component)
      const item = {
        name,
        field,
        component,
        declared,
        outerLabel: !!field.label && !declared.props.has('label')
      }
      // a radio group's items become bc-radio children
      if (field.type === 'radio-group') {
        const radio = this.resolveComponent('radio')
        item.radios = radio ? {
          component: radio,
          items: (field.items || []).map(entry => typeof entry === 'object' ? entry : { value: entry, label: String(entry) })
        } : null
      }
      return item
    },
    // the props, attributes and v-model of a field: its definition minus the schema's own keys
    fieldBindings ({ name, field, declared, outerLabel, radios }) {
      const bindings = {}
      Object.keys(field).filter(key => !SCHEMA_KEYS.includes(key) && !(radios && key === 'items')).forEach(key => {
        bindings[key] = field[key]
      })
      if (field.label) {
        if (outerLabel) {
          // labelledby for screen readers, aria-label for bc-async-form's list of invalid fields
          bindings['aria-labelledby'] = `${this.id}-${name}-label`
          bindings['aria-label'] = field.label
        } else {
          bindings.label = field.label
        }
      }
      if (field.icon) {
        if (declared.props.has('iconLeft')) {
          bindings.iconLeft = field.icon
        } else if (declared.props.has('icon')) {
          bindings.icon = field.icon
        }
      }
      // type names the component in a schema, so a text field's own type (email, tel, password) is inputType
      if (field.inputType && declared.props.has('type')) {
        bindings.type = field.inputType
      }
      if (declared.props.has('name') && bindings.name === undefined) {
        bindings.name = name
      }
      if (declared.model) {
        bindings[declared.model] = this.currentValues[name]
        bindings[`onUpdate:${declared.model}`] = value => this.setValue(name, value)
      }
      return bindings
    },
    span (field, breakpoint) {
      const span = field.span === undefined ? 12 : field.span
      if (span && typeof span === 'object') {
        return span[breakpoint] === undefined ? 12 : span[breakpoint]
      }
      // a number: from md up; one column on smaller screens
      return ['sm', 'xs'].includes(breakpoint) ? 12 : span
    },
    fieldsetProps (section) {
      const { key, fields, ...props } = section
      const bindings = {
        variant: this.variant,
        color: this.color,
        ...props,
        disabled: this.disabled || props.disabled
      }
      if (props.collapsible) {
        bindings.expanded = this.isExpanded(section)
        bindings['onUpdate:expanded'] = value => {
          this.expandedSections = { ...this.expandedSections, [key]: value }
        }
      }
      return bindings
    },
    // a collapsible section's open state: toggled by the user, else the schema's expanded (open by default)
    isExpanded (section) {
      const toggled = this.expandedSections[section.key]
      return toggled === undefined ? section.expanded !== false : toggled
    },
    // only the shown fields' values are submitted
    shownValues () {
      return Object.fromEntries(Object.entries(this.currentValues).filter(([name]) => this.shownNames.includes(name) || !this.isSchemaField(name)))
    },
    isSchemaField (name) {
      return this.sections.some(section => section.fields.some(item => item.name === name))
    },
    onSubmit () {
      this.$emit('submit', this.shownValues())
    },
    // closed sections with invalid fields open, so no message stays hidden; when the first invalid field was in one,
    // it takes the focus once shown (bc-async-form couldn't focus it while the section was inert)
    onInvalid (errors) {
      this.$emit('invalid', errors)
      const closed = this.openSectionsOf(errors.map(error => error.name))
      const first = errors[0]
      if (first && closed.some(section => section.fields.some(item => item.name === first.name))) {
        this.$nextTick(() => {
          const field = Array.from(this.$el.querySelectorAll('[data-field]')).find(({ dataset }) => dataset.field === first.name)
          const element = field && field.querySelector(FOCUSABLE)
          if (element) {
            element.focus()
          }
        })
      }
    },
    // opens the closed sections holding any of the named fields; returns them
    openSectionsOf (names) {
      const closed = this.shownSections.filter(section => section.collapsible && !this.isExpanded(section) && section.fields.some(item => names.includes(item.name)))
      if (closed.length) {
        const expanded = { ...this.expandedSections }
        closed.forEach(section => {
          expanded[section.key] = true
        })
        this.expandedSections = expanded
      }
      return closed
    },
    onReset () {
      this.reset()
    },
    // public: checks every shown field's rules (and opens closed sections with invalid fields); resolves to whether all passed
    validate () {
      return this.$refs.form.checkFields().then(errors => {
        this.openSectionsOf(errors.map(error => error.name))
        return errors.length === 0
      })
    },
    // public: hides every field's message
    resetValidation () {
      this.$refs.form.resetValidation()
    },
    // public: restores the values the form started with
    reset () {
      this.currentValues = copyValue(this.initialValues)
      this.$emit('update:values', this.currentValues)
      this.$emit('reset')
    }
  }
}
</script>
<style>
.bc-schema-form .bc-schema-form-actions
{
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
