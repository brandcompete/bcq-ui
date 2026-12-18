<template>
  <bc-container :inert="inert" :class="componentCssClasses">
    <bc-container tag="ol" :class="headerCssClasses">
      <template v-for="(stepProps, index) in getSteps()" :key="index">
        <bc-container tag="li" :class="headerStepCssClasses">
          <component :is="editable ? 'button' : 'span'" :type="editable ? 'button' : null" :class="headerButtonCssClasses(stepProps, index)" :disabled="editable ? !canClickStep(stepProps, index) : null" :aria-current="index === step ? 'step' : null" :title="stepProps.label" @click="editable ? goTo(index) : null">
            <span :class="indicatorCssClasses(stepProps, index)">
              <bc-icon :name="indicatorIcon(stepProps, index)" :provider="iconProvider" v-if="indicatorIcon(stepProps, index)" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span :class="labelsCssClasses">
              <span :class="labelCssClasses" v-text="stepProps.label" />
              <span :class="hintCssClasses" v-text="stepProps.hint" v-if="stepProps.hint" />
            </span>
            <span v-if="currentLabels[stepStatus(stepProps, index)]" :class="['sr-only']" v-text="`, ${currentLabels[stepStatus(stepProps, index)]}`" />
          </component>
          <!-- vertical: the current step's content and actions sit under its header, next to a connector line; keep the content markup in sync with the horizontal one below (the actions are <bc-stepper-actions> in both) -->
          <bc-container :class="verticalBodyCssClasses" v-if="vertical">
            <bc-container aria-hidden="true" :class="verticalConnectorCssClasses(index)" />
            <bc-container :class="verticalBodyContentCssClasses">
              <bc-container :class="contentCssClasses" v-if="isStepRendered(index)" v-show="index === step">
                <component :is="getStepVNodes()[index]" />
              </bc-container>
              <bc-stepper-actions
                :color="color"
                :size="size"
                :variant="variant"
                :uppercase="labelsUppercase"
                :icon-provider="iconProvider"
                :loading="pending"
                :previous-disabled="!canGoPrevious()"
                :next-disabled="!canGoNext()"
                :previous-icon="previousIcon"
                :previous-label="previousLabel"
                :next-icon="isLastStep() ? finishIcon : nextIcon"
                :next-label="isLastStep() ? finishLabel : nextLabel"
                @previous="previous"
                @next="next"
                :class="['mb-2']"
                v-if="actions && index === step" />
            </bc-container>
          </bc-container>
        </bc-container>
        <bc-container tag="li" aria-hidden="true" :class="connectorCssClasses(index)" v-if="!vertical && index < getSteps().length - 1" />
      </template>
    </bc-container>
    <template v-if="!vertical">
      <bc-container :class="contentCssClasses">
        <template v-for="(stepVNode, index) in getStepVNodes()" :key="index">
          <component :is="stepVNode" v-if="isStepRendered(index)" v-show="index === step" />
        </template>
      </bc-container>
      <bc-stepper-actions
        :color="color"
        :size="size"
        :variant="variant"
        :uppercase="labelsUppercase"
        :icon-provider="iconProvider"
        :loading="pending"
        :previous-disabled="!canGoPrevious()"
        :next-disabled="!canGoNext()"
        :previous-icon="previousIcon"
        :previous-label="previousLabel"
        :next-icon="isLastStep() ? finishIcon : nextIcon"
        :next-label="isLastStep() ? finishLabel : nextLabel"
        @previous="previous"
        @next="next"
        v-if="actions" />
    </template>
  </bc-container>
</template>
<script>
import { Fragment, camelize } from 'vue'
import methods from '../../mixins/methods'
import BcStepperActions from './stepper-actions.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

// read after a step's label (its icon only shows it)
const DEFAULT_LABELS = {
  complete: 'completed',
  error: 'error'
}

const STEP_COMPONENT = 'BcStepperStep'

const hyphenate = str => str.replace(/\B([A-Z])/g, '-$1').toLowerCase()

export default {
  name: 'BcStepper',
  components: {
    BcStepperActions,
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('stepper'),
      // step on which "next" was last clicked: shows the error state while that step isn't valid
      attemptedStep: null,
      // step whose before-leave function refused to leave
      refusedStep: null,
      // a before-leave Promise is running
      pending: false,
      // steps shown so far: with keep-alive their content stays rendered (hidden) after leaving them
      visitedSteps: [this.step]
    }
  },
  emits: [
    'complete',
    'update:step'
  ],
  watch: {
    step (step) {
      this.attemptedStep = null
      this.refusedStep = null
      if (!this.visitedSteps.includes(step)) {
        this.visitedSteps.push(step)
      }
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
      return [
        this.baseCss,
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? 'disabled' : null
      ]
    },
    headerCssClasses () {
      return [
        `${this.baseCss}-header`,
        'flex',
        this.vertical ? ['flex-column', 'align-items-stretch'] : ['align-items-center', 'gap-2'],
        'p-0',
        'm-0'
      ]
    },
    headerStepCssClasses () {
      return [
        `${this.baseCss}-header-step`,
        'flex',
        this.vertical ? 'flex-column' : null,
        'min-w-0'
      ]
    },
    verticalBodyCssClasses () {
      return [
        `${this.baseCss}-vertical-body`,
        'flex'
      ]
    },
    verticalBodyContentCssClasses () {
      return [
        `${this.baseCss}-vertical-body-content`,
        'flex-1',
        'min-w-0'
      ]
    },
    labelsCssClasses () {
      return [
        `${this.baseCss}-header-labels`,
        'flex',
        'flex-column',
        'min-w-0',
        'text-left'
      ]
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-header-label`,
        this.makeFontWeight(this.fontWeight),
        this.labelsUppercase ? 'uppercase' : null,
        'truncate'
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-header-hint`,
        'text-xs',
        'opacity-70',
        this.labelsUppercase ? 'uppercase' : null,
        'truncate'
      ]
    },
    contentCssClasses () {
      return [
        `${this.baseCss}-content`,
        this.vertical ? 'mt-2' : 'mt-4'
      ]
    }
  },
  props: {
    actions: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    completeColor: {
      type: String,
      default: 'success'
    },
    completeIcon: {
      type: String,
      default: 'check'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    editable: {
      type: Boolean,
      default: false
    },
    errorIcon: {
      type: String,
      default: 'alert'
    },
    finishIcon: {
      type: String,
      default: 'check'
    },
    finishLabel: {
      type: String,
      default: 'Finish'
    },
    fontWeight: {
      type: String,
      default: 'semibold'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    keepAlive: {
      type: Boolean,
      default: false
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
    nextIcon: {
      type: String,
      default: 'chevron-right'
    },
    nextLabel: {
      type: String,
      default: 'Next'
    },
    nonLinear: {
      type: Boolean,
      default: false
    },
    previousIcon: {
      type: String,
      default: 'chevron-left'
    },
    previousLabel: {
      type: String,
      default: 'Previous'
    },
    size: {
      type: String,
      default: 'sm'
    },
    step: {
      type: Number,
      default: 0
    },
    variant: {
      type: String,
      default: 'solid'
    },
    vertical: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    // the <bc-stepper-step> vnodes of the default slot, in order; v-for/template wrappers (fragments) are flattened.
    // Called while rendering (not cached in a computed): $slots isn't reactive, but the stepper re-renders whenever its slot content changes
    getStepVNodes () {
      const collect = vnodes => vnodes.reduce((steps, vnode) => {
        if (vnode.type === Fragment && Array.isArray(vnode.children)) {
          return steps.concat(collect(vnode.children))
        }
        return vnode.type && vnode.type.name === STEP_COMPONENT ? steps.concat(vnode) : steps
      }, [])
      return this.$slots.default ? collect(this.$slots.default()) : []
    },
    // the props of every <bc-stepper-step>, as the step component itself sees them: camelCase keys,
    // defaults applied, Boolean attributes without a value (<bc-stepper-step complete>) as true, absent Booleans as their default or false
    getSteps () {
      return this.getStepVNodes().map(vnode => {
        const definitions = vnode.type.props || {}
        const passed = Object.keys(vnode.props || {}).reduce((all, key) => {
          all[camelize(key)] = vnode.props[key]
          return all
        }, {})
        return Object.keys(definitions).reduce((stepProps, key) => {
          const definition = definitions[key]
          const value = passed[key]
          if (definition.type === Boolean) {
            stepProps[key] = value === undefined
              ? definition.default === true
              : value === true || value === '' || value === hyphenate(key)
          } else if (value !== undefined) {
            stepProps[key] = value
          } else if (typeof definition.default === 'function' && definition.type !== Function) {
            stepProps[key] = definition.default()
          } else {
            stepProps[key] = definition.default
          }
          return stepProps
        }, {})
      })
    },
    // the current step, and with keep-alive every step visited before (shown with v-show, so its content keeps its state)
    isStepRendered (index) {
      return index === this.step || (this.keepAlive && this.visitedSteps.includes(index))
    },
    isLastStep () {
      return this.step >= this.getSteps().length - 1
    },
    stepStatus (stepProps, index) {
      if (stepProps.error || index === this.refusedStep || (index === this.attemptedStep && !stepProps.valid)) {
        return 'error'
      }
      if (index === this.step) {
        return 'current'
      }
      return stepProps.complete || index < this.step ? 'complete' : 'upcoming'
    },
    // linear unless non-linear: only the steps before the current one and the next one can be selected, so no step
    // (and none of its valid/before-leave conditions) can be skipped by clicking the header or calling goTo()
    canSelectStep (stepProps, index) {
      if (this.disabled || stepProps.disabled) {
        return false
      }
      return this.nonLinear || index <= this.step + 1
    },
    // header steps are clickable only with editable
    canClickStep (stepProps, index) {
      return this.editable && index !== this.step && this.canSelectStep(stepProps, index)
    },
    // the current step's conditions for moving forward: its valid prop, then its before-leave function
    // (true/false or a Promise of it; anything but false allows). Resolves to true when the step may be left
    leaveCurrentStep (to) {
      if (this.pending) {
        return Promise.resolve(false)
      }
      const current = this.getSteps()[this.step]
      this.attemptedStep = this.step
      this.refusedStep = null
      if (!current) {
        return Promise.resolve(true)
      }
      if (!current.valid) {
        return Promise.resolve(false)
      }
      if (!current.beforeLeave) {
        return Promise.resolve(true)
      }
      const from = this.step
      this.pending = true
      return Promise.resolve(current.beforeLeave({ from, to })).then(allowed => {
        this.pending = false
        if (allowed === false) {
          this.refusedStep = from
        }
        return allowed !== false
      }, error => {
        // a rejected before-leave counts as a refusal; rethrown so the error stays visible
        this.pending = false
        this.refusedStep = from
        throw error
      })
    },
    goTo (index) {
      const steps = this.getSteps()
      if (index === this.step || index < 0 || index >= steps.length || !this.canSelectStep(steps[index], index)) {
        return Promise.resolve(false)
      }
      const allowed = index > this.step ? this.leaveCurrentStep(index) : Promise.resolve(true)
      return allowed.then(ok => {
        if (ok) {
          this.$emit('update:step', index)
        }
        return ok
      })
    },
    // on the last step "next" emits complete instead of moving
    next () {
      if (!this.isLastStep()) {
        return this.goTo(this.step + 1)
      }
      return this.leaveCurrentStep(null).then(ok => {
        if (ok) {
          this.$emit('complete')
        }
        return ok
      })
    },
    previous () {
      return this.goTo(this.step - 1)
    },
    canGoPrevious () {
      const steps = this.getSteps()
      return this.step > 0 && Boolean(steps[this.step - 1]) && this.canSelectStep(steps[this.step - 1], this.step - 1)
    },
    // on the last step "next" completes the stepper
    canGoNext () {
      const steps = this.getSteps()
      if (this.disabled || !steps.length) {
        return false
      }
      return this.isLastStep() || this.canSelectStep(steps[this.step + 1], this.step + 1)
    },
    indicatorIcon (stepProps, index) {
      const status = this.stepStatus(stepProps, index)
      if (status === 'error') {
        return this.errorIcon
      }
      if (status === 'complete') {
        return this.completeIcon
      }
      return stepProps.icon || null
    },
    headerButtonCssClasses (stepProps, index) {
      return [
        `${this.baseCss}-header-button`,
        `${this.baseCss}-header-button-${this.stepStatus(stepProps, index)}`,
        'flex',
        'align-items-center',
        'gap-2',
        'min-w-0',
        'select-none',
        this.canClickStep(stepProps, index) ? 'cursor-pointer' : 'cursor-default',
        stepProps.disabled ? 'disabled' : null
      ]
    },
    indicatorCssClasses (stepProps, index) {
      const status = this.stepStatus(stepProps, index)
      return [
        `${this.baseCss}-header-indicator`,
        'flex',
        'align-items-center',
        'justify-content-center',
        'flex-none',
        'border-round-full',
        'transition-all',
        'transition-duration-300',
        status === 'error' ? 'bg-danger-solid' : null,
        status === 'current' ? this.makeUiColorVariant(this.color, 'solid') : null,
        status === 'complete' ? this.makeUiColorVariant(this.completeColor, 'solid') : null
      ]
    },
    connectorCssClasses (index) {
      return [
        `${this.baseCss}-header-connector`,
        index < this.step ? this.makeUiColorVariant(this.color, 'solid') : null,
        'flex-1',
        'transition-all',
        'transition-duration-300'
      ]
    },
    // vertical: the line from a step's indicator down to the next one (invisible after the last step)
    verticalConnectorCssClasses (index) {
      const last = index >= this.getSteps().length - 1
      return [
        `${this.baseCss}-vertical-connector`,
        last ? `${this.baseCss}-vertical-connector-last` : null,
        !last && index < this.step ? this.makeUiColorVariant(this.color, 'solid') : null,
        'flex-none',
        'transition-all',
        'transition-duration-300'
      ]
    }
  }
}
</script>
<style>
.bc-stepper .bc-stepper-header
{
  list-style: none;
}

.bc-stepper .bc-stepper-header-button
{
  background: none;
  border: 0;
  color: inherit;
  padding: 0;
}

.bc-stepper .bc-stepper-header-indicator
{
  width: 2em;
  height: 2em;
  box-sizing: border-box;
}

.bc-stepper .bc-stepper-header-button-upcoming .bc-stepper-header-indicator
{
  border: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-stepper .bc-stepper-header-button-upcoming .bc-stepper-header-indicator
{
  border-color: var(--border-color-dark);
}

.bc-stepper .bc-stepper-header-button-upcoming .bc-stepper-header-labels
{
  opacity: .6;
}

.bc-stepper .bc-stepper-header-connector
{
  min-width: 1rem;
  height: 1px;
  background: var(--border-color-light);
}

.bc-app-theme-dark .bc-stepper .bc-stepper-header-connector
{
  background: var(--border-color-dark);
}

.bc-stepper .bc-stepper-vertical-body
{
  min-height: 1.5rem;
  margin: .25rem 0;
}

.bc-stepper .bc-stepper-vertical-connector
{
  width: 1px;
  margin-left: calc(1em - .5px);
  background: var(--border-color-light);
}

.bc-app-theme-dark .bc-stepper .bc-stepper-vertical-connector
{
  background: var(--border-color-dark);
}

.bc-stepper .bc-stepper-vertical-connector.bc-stepper-vertical-connector-last
{
  background: transparent;
}

.bc-stepper .bc-stepper-vertical-body-content
{
  padding-left: calc(1em + .5rem - .5px);
}
</style>
