<template>
  <!-- the gutter before this pane (none before the first): a fragment, so gutters and panes are siblings in the splitter -->
  <div
    v-if="splitter && index > 0"
    v-bind="splitter.gutterAttrs(index)"
    :class="splitter.gutterCssClasses(index)"
    @pointerdown="splitter.startResize(index, $event)"
    @keydown="splitter.onGutterKeyDown(index, $event)"
    @dblclick="splitter.toggleCollapse(index)">
    <span :class="[`${splitter.baseCss}-gutter-grip`]" />
  </div>
  <div ref="pane" :id="id" v-bind="$attrs" :inert="collapsed || null" :class="componentCssClasses" :style="componentStyle">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcSplitterPane',
  mixins: [
    methods
  ],
  inheritAttrs: false,
  inject: {
    splitter: {
      from: 'bcSplitter',
      default: null
    }
  },
  data () {
    return {
      id: `bc-splitter-pane-${this.uuid()}`,
      baseCss: this.componentBaseCss('splitter-pane'),
      // what the splitter keeps of this pane (a plain object, not the component)
      registration: null
    }
  },
  computed: {
    index () {
      return this.splitter ? this.splitter.paneIndex(this.id) : -1
    },
    collapsed () {
      return Boolean(this.splitter && this.splitter.isCollapsed(this.index))
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.collapsed ? `${baseCss}-collapsed` : null,
        'relative',
        'overflow-auto'
      ]
    },
    componentStyle () {
      return this.splitter ? this.splitter.paneStyle(this.index) : null
    }
  },
  props: {
    collapsible: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    max: {
      type: Number
    },
    min: {
      type: Number
    },
    size: {
      type: Number
    }
  },
  mounted () {
    if (this.splitter) {
      this.registration = {
        id: this.id,
        element: () => this.$refs.pane,
        props: () => this.$props
      }
      this.splitter.registerPane(this.registration)
    }
  },
  beforeUnmount () {
    if (this.splitter && this.registration) {
      this.splitter.unregisterPane(this.registration)
    }
  }
}
</script>
