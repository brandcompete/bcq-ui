<template>
  <dl :class="componentCssClasses" :style="componentStyle">
    <div v-for="(item, index) in items" :key="item.name || index" :class="[`${baseCss}-item`, item.full ? `${baseCss}-item-full` : null]">
      <dt :class="[`${baseCss}-label`, makeFontWeight(labelWeight)]">
        <slot name="label" :item="item" :index="index">
          <bc-icon v-if="item.icon" :name="item.icon" :provider="iconProvider" :class="[`${baseCss}-icon`]" />
          <span>{{ item.label }}</span>
        </slot>
      </dt>
      <dd :class="[`${baseCss}-value`]">
        <div :class="[`${baseCss}-content`]">
          <slot :name="valueSlot(item)" :item="item" :index="index" :value="item.value" :text="textOf(item)">
            <bc-inline-edit
              v-if="item.editable"
              :value="item.value"
              :type="item.type || 'text'"
              :multiline="Boolean(item.multiline)"
              :rules="item.rules || []"
              :save="save ? (value, previous) => save(item, value, previous) : undefined"
              :labels="inlineEditLabels"
              :size="size"
              :aria-label="item.label"
              @update:value="value => onEdit(item, index, value)" />
            <a v-else-if="item.href && !isEmpty(item)" :href="item.href" :target="item.target" :rel="item.target === '_blank' ? 'noopener' : null" :class="['underline']">{{ textOf(item) }}</a>
            <span v-else :class="[isEmpty(item) ? 'opacity-50' : null]">{{ textOf(item) }}</span>
          </slot>
        </div>
        <bc-copy-btn v-if="canCopy(item)" :text="copyText(item)" :labels="{ ...copyLabels, copy: currentLabels.copy.replace('{label}', item.label) }" color="secondary" variant="ghost" size="xs" :class="[`${baseCss}-copy`]" />
      </dd>
    </div>
  </dl>
</template>
<script>
import methods from '../../mixins/methods'
import BcCopyBtn from '../copy-btn/copy-btn.vue'
import BcIcon from '../icon/icon.vue'
import BcInlineEdit from '../inline-edit/inline-edit.vue'

const DEFAULT_LABELS = {
  copied: 'Copied',
  copy: 'Copy {label}',
  empty: '–',
  failed: 'Copy failed',
  no: 'No',
  yes: 'Yes'
}

const toLength = value => typeof value === 'number' ? `${value}px` : value

export default {
  name: 'BcDescriptionList',
  components: {
    BcCopyBtn,
    BcIcon,
    BcInlineEdit
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('description-list')
    }
  },
  emits: [
    'edit',
    'update:items'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.layout}`,
        this.divider ? `${this.baseCss}-divided` : null,
        this.dense ? `${this.baseCss}-dense` : null,
        this.makeFontSize(this.size)
      ]
    },
    componentStyle () {
      const columns = Math.max(1, parseInt(this.columns, 10) || 1)
      return {
        '--bc-description-list-label-width': toLength(this.labelWidth),
        // as in bc-auto-grid: never narrower than a 1/n share, so at most n columns fit, and fewer when it gets tight
        gridTemplateColumns: columns > 1
          ? `repeat(auto-fill, minmax(min(100%, max(${toLength(this.minColumnWidth)}, calc((100% - ${columns - 1} * 2rem) / ${columns}))), 1fr))`
          : 'minmax(0, 1fr)'
      }
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    copyLabels () {
      const { copied, failed } = this.currentLabels
      return { copied, failed }
    },
    inlineEditLabels () {
      return { empty: this.currentLabels.empty }
    }
  },
  props: {
    columns: {
      type: [
        Number,
        String
      ],
      default: 1
    },
    copyable: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    },
    divider: {
      type: Boolean,
      default: true
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    // v-model: [{ label, value, name, icon, href, target, copy, full, editable, type, multiline, rules }]
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelWeight: {
      type: String,
      default: 'normal'
    },
    labelWidth: {
      type: [
        Number,
        String
      ],
      default: '10rem'
    },
    // horizontal: the label beside its value while there is room
    layout: {
      type: String,
      default: 'horizontal',
      validator: value => {
        return [
          'horizontal',
          'vertical'
        ].includes(value)
      }
    },
    minColumnWidth: {
      type: [
        Number,
        String
      ],
      default: '260px'
    },
    // (item, value, previous) => Promise: saves an edited value first, e.g. on a server
    save: {
      type: Function
    },
    size: {
      type: String,
      default: 'sm'
    }
  },
  methods: {
    // a slot of its own for one item, or the one for all
    valueSlot ({ name }) {
      return name && this.$slots[`value-${name}`] ? `value-${name}` : 'value'
    },
    isEmpty ({ value }) {
      return value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)
    },
    textOf (item) {
      const { value } = item
      const { empty, no, yes } = this.currentLabels
      if (this.isEmpty(item)) {
        return empty
      }
      if (typeof value === 'boolean') {
        return value ? yes : no
      }
      return Array.isArray(value) ? value.join(', ') : String(value)
    },
    // copy: true, false or another text than the shown one
    canCopy (item) {
      const { copy = this.copyable } = item
      return typeof copy === 'string' || (copy && !this.isEmpty(item))
    },
    copyText (item) {
      return typeof item.copy === 'string' ? item.copy : this.textOf(item)
    },
    onEdit (item, index, value) {
      this.$emit('update:items', this.items.map((other, position) => position === index ? { ...other, value } : other))
      this.$emit('edit', { item, index, value, previous: item.value })
    }
  }
}
</script>
<style>
.bc-description-list
{
  display: grid;
  column-gap: 2rem;
  margin: 0;
}

.bc-description-list .bc-description-list-item
{
  min-width: 0;
  padding: 0.75rem 0;
}

.bc-description-list-dense .bc-description-list-item
{
  padding: 0.375rem 0;
}

.bc-description-list .bc-description-list-item-full
{
  grid-column: 1 / -1;
}

/* a line above every item; the ones of the first row, whatever the number of columns, are cut off */
.bc-description-list-divided
{
  clip-path: inset(2px -100vmax -100vmax -100vmax);
}

.bc-description-list-divided .bc-description-list-item
{
  border-top: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-description-list-divided .bc-description-list-item
{
  border-top-color: var(--border-color-dark);
}

/* the text's baseline is the label's, not the icon's */
.bc-description-list .bc-description-list-label > span:last-child
{
  align-self: baseline;
}

/* the value goes under its label where less than 12rem are left for it, in all items at the same width */
.bc-description-list-horizontal .bc-description-list-item
{
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 1rem;
}

.bc-description-list-vertical .bc-description-list-label
{
  margin-bottom: 0.25rem;
}

.bc-description-list .bc-description-list-label
{
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  overflow-wrap: anywhere;
  opacity: 0.7;
}

.bc-description-list-horizontal .bc-description-list-label
{
  flex: 0 0 min(100%, var(--bc-description-list-label-width));
}

.bc-description-list .bc-description-list-icon
{
  flex-shrink: 0;
  font-size: 1.25em;
}

.bc-description-list .bc-description-list-value
{
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
}

.bc-description-list-horizontal .bc-description-list-value
{
  flex: 1 1 min(100%, 12rem);
}

.bc-description-list .bc-description-list-content
{
  flex: 0 1 auto;
  min-width: 0;
  overflow-wrap: anywhere;
}

/* an editable value: its text lines up with the others, the field gets the whole width */
.bc-description-list .bc-description-list-content:has(> .bc-inline-edit)
{
  --bc-inline-edit-height: 0;
  flex: 1 1 auto;
}

.bc-description-list .bc-inline-edit .bc-inline-edit-display
{
  width: auto;
  margin: calc(-0.25rem - 1px) 0 calc(-0.25rem - 1px) calc(-0.25rem - 1px);
}

/* in the middle of the value, without making a row of one line higher */
.bc-description-list .bc-description-list-copy
{
  display: inline-flex;
  align-items: center;
  align-self: center;
  flex-shrink: 0;
  height: 1lh;
}
</style>
