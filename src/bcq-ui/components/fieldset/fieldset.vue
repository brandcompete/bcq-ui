<template>
  <!-- a native fieldset: its legend names the group for screen readers, its disabled disables every field inside -->
  <fieldset
    :id="id"
    :disabled="disabled"
    :inert="inert"
    :aria-describedby="describedBy"
    :class="componentCssClasses"
    :style="componentStyle">
    <!-- the legend stays the first child (it names the group); floated, so it is laid out like any header -->
    <legend :class="[`${baseCss}-legend`]">
      <button
        v-if="collapsible"
        type="button"
        :aria-expanded="currentExpanded ? 'true' : 'false'"
        :aria-controls="`${id}-body`"
        :class="[`${baseCss}-heading`, `${baseCss}-toggle`, 'flex', 'align-items-center', 'w-full']"
        @click="toggle">
        <bc-icon v-if="icon" :name="icon" :provider="iconProvider" :class="[`${baseCss}-icon`]" />
        <span :class="[`${baseCss}-title`, 'font-semibold']"><slot name="legend">{{ legend }}</slot></span>
        <span v-if="badge" :class="[`${baseCss}-badge`, 'text-xs', 'font-semibold']">{{ badge }}</span>
        <bc-icon name="chevron-down" :provider="iconProvider" :class="[`${baseCss}-chevron`]" />
      </button>
      <span v-else :class="[`${baseCss}-heading`, 'flex', 'align-items-center']">
        <bc-icon v-if="icon" :name="icon" :provider="iconProvider" :class="[`${baseCss}-icon`]" />
        <span :class="[`${baseCss}-title`, 'font-semibold']"><slot name="legend">{{ legend }}</slot></span>
        <span v-if="badge" :class="[`${baseCss}-badge`, 'text-xs', 'font-semibold']">{{ badge }}</span>
      </span>
    </legend>
    <div v-if="$slots.actions" ref="actions" :class="[`${baseCss}-actions`, 'flex', 'align-items-center']">
      <slot name="actions" />
    </div>
    <div v-if="hasDescription" :id="`${id}-description`" :class="[`${baseCss}-description`, 'text-sm']">
      <slot name="description">{{ description }}</slot>
    </div>
    <!-- always rendered, so a message that appears later is announced -->
    <div :id="`${id}-error`" aria-live="polite" :class="[`${baseCss}-error`, errorMessage ? 'flex' : null, 'align-items-center', 'text-sm']">
      <template v-if="errorMessage">
        <bc-icon name="alert-circle-outline" :provider="iconProvider" :class="['mr-1']" />
        <span>{{ errorMessage }}</span>
      </template>
    </div>
    <!-- collapsing animates the row from 0fr to 1fr; inert keeps the hidden fields out of the Tab order -->
    <div :id="`${id}-body`" :inert="collapsed" :class="[`${baseCss}-body`]">
      <div :class="[`${baseCss}-body-inner`]">
        <div :class="[`${baseCss}-content`]">
          <slot />
        </div>
        <div v-if="$slots.footer" :class="[`${baseCss}-footer`, 'flex', 'align-items-center']">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </fieldset>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'

const VARIANTS = [
  'outline',
  'soft',
  'ghost'
]

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcFieldset',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('fieldset'),
      id: `bc-fieldset-${this.uuid()}`,
      // own copy of expanded: works unbound too
      currentExpanded: this.expanded,
      // the actions' width, kept free at the legend's end (they sit over it)
      actionsWidth: 0,
      // the fieldset's padding at the top and end, where the actions go (utility classes can change it)
      actionsOffset: null
    }
  },
  emits: [
    'update:expanded'
  ],
  watch: {
    expanded (value) {
      this.currentExpanded = value
    }
  },
  computed: {
    currentVariant () {
      return VARIANTS.includes(this.variant) ? this.variant : 'outline'
    },
    collapsed () {
      return this.collapsible && !this.currentExpanded
    },
    errorMessage () {
      return typeof this.error === 'string' ? this.error : ''
    },
    hasError () {
      return !!this.error
    },
    hasDescription () {
      return !!(this.description || this.$slots.description)
    },
    // the description and the error message, read after the group's name
    describedBy () {
      const ids = [
        this.hasDescription ? `${this.id}-description` : null,
        this.errorMessage ? `${this.id}-error` : null
      ].filter(Boolean)
      return ids.length ? ids.join(' ') : null
    },
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.currentVariant}`,
        this.currentVariant === 'ghost' ? null : this.makeBorderRadius(this.roundness),
        this.elevation && this.currentVariant !== 'ghost' ? this.makeElevation(this.elevation) : null,
        this.focusAccent ? `${this.baseCss}-focus-accent` : null,
        this.collapsible ? `${this.baseCss}-collapsible` : null,
        this.collapsed ? `${this.baseCss}-collapsed` : null,
        this.hasError ? `${this.baseCss}-has-error` : null,
        this.disabled ? `${this.baseCss}-disabled` : null
      ]
    },
    // the accent for both themes, picked by the theme rule; red while there is an error
    componentStyle () {
      const color = this.hasError ? 'danger' : this.color
      return {
        '--bc-fieldset-actions-width': this.actionsWidth ? `${this.actionsWidth}px` : null,
        '--bc-fieldset-actions-top': this.actionsOffset ? `${this.actionsOffset.top}px` : null,
        '--bc-fieldset-actions-right': this.actionsOffset ? `${this.actionsOffset.right}px` : null,
        '--bc-fieldset-accent-light': `var(--bg-${color}-solid)`,
        '--bc-fieldset-accent-dark': `var(--bg-${color}-solid-dark)`
      }
    }
  },
  props: {
    badge: {
      type: String
    },
    collapsible: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    description: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String
    },
    error: {
      type: [
        Boolean,
        String
      ],
      default: false
    },
    expanded: {
      type: Boolean,
      default: true
    },
    focusAccent: {
      type: Boolean,
      default: true
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    legend: {
      type: String
    },
    roundness: {
      type: String,
      default: 'md'
    },
    variant: {
      type: String,
      default: 'outline'
    }
  },
  mounted () {
    this.observeActions()
  },
  updated () {
    this.observeActions()
  },
  beforeUnmount () {
    if (this.actionsObserver) {
      this.actionsObserver.disconnect()
    }
  },
  methods: {
    // the actions slot can change size (a button's label, a loading state): watched, not measured once
    observeActions () {
      const actions = this.$refs.actions
      if (actions === this.observedActions) {
        return
      }
      if (this.actionsObserver) {
        this.actionsObserver.disconnect()
      }
      this.observedActions = actions
      this.actionsWidth = 0
      if (!actions || typeof ResizeObserver === 'undefined') {
        return
      }
      this.actionsObserver = new ResizeObserver(() => {
        const style = getComputedStyle(this.$el)
        this.actionsWidth = Math.ceil(actions.getBoundingClientRect().width)
        this.actionsOffset = { top: parseFloat(style.paddingTop) || 0, right: parseFloat(style.paddingRight) || 0 }
      })
      this.actionsObserver.observe(actions)
      this.actionsObserver.observe(this.$el)
    },
    toggle () {
      this.setExpanded(!this.currentExpanded)
    },
    expand () {
      this.setExpanded(true)
    },
    collapse () {
      this.setExpanded(false)
    },
    setExpanded (value) {
      this.currentExpanded = value
      if (value !== this.expanded) {
        this.$emit('update:expanded', value)
      }
    }
  }
}
</script>
<style>
.bc-fieldset
{
  --bc-fieldset-accent: var(--bc-fieldset-accent-light);
  --bc-fieldset-border: var(--fieldset-border-light);
  position: relative;
  min-width: 0;
  border: 1px solid transparent;
  transition: border-color 0.2s, box-shadow 0.2s;
}

/* margin and padding as heavy as normalize.css's fieldset reset (an element selector), which they come after, and
   lighter than utility classes, so mt-4, px-3, ... on the fieldset win */
fieldset:where(.bc-fieldset)
{
  margin: 0;
  padding: 1rem 1.25rem 1.25rem;
}

.bc-app-theme-dark .bc-fieldset
{
  --bc-fieldset-accent: var(--bc-fieldset-accent-dark);
  --bc-fieldset-border: var(--fieldset-border-dark);
}

.bc-fieldset.bc-fieldset-outline
{
  border-color: var(--bc-fieldset-border);
}

.bc-fieldset.bc-fieldset-soft
{
  background: color-mix(in srgb, var(--bc-fieldset-accent) 7%, transparent);
}

fieldset:where(.bc-fieldset.bc-fieldset-ghost)
{
  padding: 0 0 1rem;
}

/* where the focus is: the accent on the border (outline), a bar at the start (soft), the header's line (ghost) */
.bc-fieldset.bc-fieldset-outline.bc-fieldset-focus-accent:focus-within,
.bc-fieldset.bc-fieldset-outline.bc-fieldset-has-error
{
  border-color: var(--bc-fieldset-accent);
}

.bc-fieldset.bc-fieldset-soft.bc-fieldset-focus-accent:focus-within,
.bc-fieldset.bc-fieldset-soft.bc-fieldset-has-error
{
  box-shadow: inset 3px 0 0 var(--bc-fieldset-accent);
}

/* the legend floated: no notch in the border, laid out like a header */
.bc-fieldset .bc-fieldset-legend
{
  float: left;
  width: 100%;
  margin: 0;
  padding: 0;
}

/* everything after it starts below it (the body is a grid, which would otherwise sit next to the float) */
.bc-fieldset > :not(legend)
{
  clear: both;
}

.bc-fieldset .bc-fieldset-heading
{
  gap: 0.5rem;
  min-height: 2rem;
  font-size: 1rem;
  line-height: 1.3;
}

/* ghost: the line under the whole header (legend, description, error), also under a closed section */
.bc-fieldset.bc-fieldset-ghost .bc-fieldset-body
{
  margin-top: 0.75rem;
  border-top: 1px solid var(--bc-fieldset-border);
}

.bc-fieldset.bc-fieldset-ghost.bc-fieldset-focus-accent:focus-within .bc-fieldset-body,
.bc-fieldset.bc-fieldset-ghost.bc-fieldset-has-error .bc-fieldset-body
{
  border-top-color: var(--bc-fieldset-accent);
}

.bc-fieldset .bc-fieldset-icon
{
  color: var(--bc-fieldset-accent);
  font-size: 1.25rem;
}

.bc-fieldset .bc-fieldset-title
{
  min-width: 0;
  overflow-wrap: anywhere;
}

.bc-fieldset .bc-fieldset-badge
{
  padding: 0.0625rem 0.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  opacity: 0.8;
}

/* the toggle: the whole header, reset to look like it */
.bc-fieldset .bc-fieldset-toggle
{
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0.375rem;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.bc-fieldset .bc-fieldset-toggle:focus-visible
{
  box-shadow: 0 0 0 2px var(--bc-fieldset-accent);
}

.bc-fieldset .bc-fieldset-chevron
{
  margin-left: auto;
  font-size: 1.25rem;
  opacity: 0.7;
  transition: transform 0.2s;
}

.bc-fieldset.bc-fieldset-collapsed .bc-fieldset-chevron
{
  transform: rotate(-90deg);
}

/* actions at the header's end: the legend leaves room for them */
.bc-fieldset .bc-fieldset-actions
{
  position: absolute;
  top: var(--bc-fieldset-actions-top, 1rem);
  right: var(--bc-fieldset-actions-right, 1.25rem);
  gap: 0.25rem;
  min-height: 2rem;
}

.bc-fieldset.bc-fieldset-ghost .bc-fieldset-actions
{
  top: var(--bc-fieldset-actions-top, 0);
  right: var(--bc-fieldset-actions-right, 0);
}

.bc-fieldset .bc-fieldset-legend:has(~ .bc-fieldset-actions)
{
  padding-right: calc(var(--bc-fieldset-actions-width, 0px) + 0.75rem);
}

.bc-fieldset .bc-fieldset-description
{
  margin-top: 0.25rem;
  opacity: 0.7;
}

.bc-fieldset .bc-fieldset-error
{
  margin-top: 0.25rem;
  color: var(--bc-fieldset-accent);
}

.bc-fieldset .bc-fieldset-body
{
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 0.25s ease, border-color 0.2s;
}

.bc-fieldset.bc-fieldset-collapsed .bc-fieldset-body
{
  grid-template-rows: 0fr;
}

.bc-fieldset .bc-fieldset-body-inner
{
  min-height: 0;
  overflow: hidden;
}

/* inside overflow: hidden, focus rings of the fields would be cut off at the edges */
.bc-fieldset:not(.bc-fieldset-collapsed) .bc-fieldset-body-inner
{
  overflow: visible;
}

.bc-fieldset .bc-fieldset-content
{
  padding-top: 1rem;
}

.bc-fieldset .bc-fieldset-footer
{
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--bc-fieldset-border);
}

.bc-fieldset.bc-fieldset-disabled .bc-fieldset-body,
.bc-fieldset.bc-fieldset-disabled .bc-fieldset-description
{
  opacity: 0.5;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-fieldset,
  .bc-fieldset .bc-fieldset-body,
  .bc-fieldset .bc-fieldset-chevron
  {
    transition: none;
  }
}
</style>
