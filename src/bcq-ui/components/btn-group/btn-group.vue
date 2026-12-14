<template>
  <!-- exclusive: a radio group (one Tab stop, arrow keys choose); otherwise a group of toggle buttons -->
  <bc-container
    :role="exclusive ? 'radiogroup' : 'group'"
    :aria-disabled="disabled ? 'true' : null"
    :display="block ? 'block' : 'inline-block'"
    :class="componentCssClasses"
    :style="componentStyle"
    :inert="inert"
    @keydown="onKeyDown">
    <bc-container>
      <bc-table-layout role="none" equal-cells x-align="center" y-align="middle">
        <bc-table-layout-row role="none">
          <bc-table-layout-cell role="none" v-for="(button, index) in buttons" :key="button.name" :class="[isSelected(button) && !selectedVariant ? [`${baseCss}-btn-selected`, 'relative'] : null]">
            <bc-btn
              @click="onBtnClick(button.name)"
              block
              elevation="none"
              roundness="none"
              :data-index="index"
              :role="exclusive ? 'radio' : null"
              :tabindex="exclusive ? (index === tabStopIndex ? 0 : -1) : null"
              :icon-provider="iconProvider"
              :title="button.hint"
              :aria-checked="exclusive ? (isSelected(button) ? 'true' : 'false') : null"
              :aria-pressed="exclusive ? null : (isSelected(button) ? 'true' : 'false')"
              :aria-label="button.label ? null : button.hint || button.name"
              :disabled="disabled || button.disabled"
              :inert="button.inert"
              :font-weight="fontWeight"
              :uppercase="uppercase"
              :size="size"
              :icon-left="button.icon"
              :icon="button.label ? null : button.icon"
              :color="color"
              :variant="isSelected(button) && selectedVariant ? selectedVariant : variant">{{ button.label }}</bc-btn>
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcBtnGroup',
  components: {
    BcBtn,
    BcContainer,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('btn-group')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeElevation(this.elevation),
        this.makeBorderRadius(this.roundness),
        this.block ? null : 'align-middle',
        this.disabled && !this.inert ? 'disabled' : null,
        'overflow-hidden',
        'select-none'
      ]
    },
    componentStyle () {
      return {
        width: this.width
      }
    },
    // the buttons that can be focused and chosen
    enabledIndexes () {
      if (this.disabled) {
        return []
      }
      return this.buttons.map((button, index) => (button.disabled || button.inert ? null : index)).filter(index => index !== null)
    },
    // exclusive: the one Tab stop, the chosen button or else the first enabled one
    tabStopIndex () {
      const chosen = this.buttons.findIndex((button, index) => this.isSelected(button) && this.enabledIndexes.includes(index))
      return chosen > -1 ? chosen : (this.enabledIndexes.length ? this.enabledIndexes[0] : -1)
    }
  },
  emits: [
    'update:selection'
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    buttons: {
      type: Array,
      default () {
        return []
      }
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    exclusive: {
      type: Boolean,
      default: false
    },
    fontWeight: {
      type: String,
      default: 'medium'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'full'
    },
    selection: {
      type: Array,
      default () {
        return []
      }
    },
    // the selected buttons' variant (e.g. solid buttons on a soft group); without it they get a light overlay
    selectedVariant: {
      type: String
    },
    size: {
      type: String,
      default: 'sm'
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    variant: {
      type: String,
      default: 'solid'
    },
    width: {
      type: String
    }
  },
  methods: {
    isSelected (button) {
      return this.selection.includes(button.name)
    },
    // a new array every time: the selection prop is never changed in place
    onBtnClick (name) {
      if (this.exclusive) {
        if (this.selection.length !== 1 || this.selection[0] !== name) {
          this.$emit('update:selection', [name])
        }
      } else if (this.selection.includes(name)) {
        this.$emit('update:selection', this.selection.filter(item => item !== name))
      } else {
        this.$emit('update:selection', this.selection.concat([name]))
      }
    },
    // exclusive: the WAI-ARIA radio group pattern, the arrows move the focus and the choice (disabled buttons skipped)
    onKeyDown ($event) {
      if (!this.exclusive || !this.enabledIndexes.length) {
        return
      }
      const button = $event.target.closest('[data-index]')
      if (!button || !this.$el.contains(button)) {
        return
      }
      const current = this.enabledIndexes.indexOf(parseInt(button.getAttribute('data-index'), 10))
      const last = this.enabledIndexes.length - 1
      const moves = {
        ArrowRight: current < last ? current + 1 : 0,
        ArrowDown: current < last ? current + 1 : 0,
        ArrowLeft: current > 0 ? current - 1 : last,
        ArrowUp: current > 0 ? current - 1 : last,
        Home: 0,
        End: last
      }
      if (!($event.key in moves)) {
        return
      }
      $event.preventDefault()
      const index = this.enabledIndexes[moves[$event.key]]
      this.onBtnClick(this.buttons[index].name)
      const target = this.$el.querySelector(`[data-index="${index}"]`)
      if (target) {
        target.focus()
      }
    }
  }
}
</script>
<style>
.bc-btn-group .bc-btn-group-btn-selected::after
{
  content: '';
  position: absolute;
  background: var(--bc-btn-group-btn-selected);
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  pointer-events: none;
}

.bc-btn-group .bc-btn-group-btn-selected .bc-btn::before
{
  content: unset;
}

/* the group clips its rounded ends, so the buttons' focus ring is drawn inside */
.bc-btn-group .bc-btn:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-light), inset 0 0 0 4px var(--bg-theme-light);
}

.bc-app-theme-dark .bc-btn-group .bc-btn:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-dark), inset 0 0 0 4px var(--bg-theme-dark);
}
</style>
