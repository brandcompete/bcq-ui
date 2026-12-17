<template>
  <li
    role="treeitem"
    :data-index="node.index"
    :tabindex="node.key === chart.currentFocusKey && !chart.disabled ? 0 : -1"
    :aria-level="node.level + 1"
    :aria-setsize="setSize"
    :aria-posinset="position"
    :aria-expanded="hasChildren ? String(expanded) : null"
    :aria-selected="chart.isSelectable(node) ? String(selected) : null"
    :aria-disabled="node.disabled ? 'true' : null"
    :aria-busy="loading ? 'true' : null"
    :aria-labelledby="cardId"
    :class="[`${baseCss}-branch`]"
    @focus="chart.onNodeFocus(node)">
    <div
      :id="cardId"
      :class="chart.nodeCssClasses(node)"
      :style="chart.nodeStyle(node)"
      @click="chart.onNodeClick(node, $event)">
      <node-slot v-if="chart.hasNodeSlot()" :render="chart.nodeSlot" :scope="scope" />
      <template v-else-if="node.members">
        <span v-if="node.label" :class="[`${baseCss}-group-label`, 'text-xs', 'opacity-70', 'mb-2']" v-text="node.label" />
        <span :class="[`${baseCss}-members`, 'flex', 'justify-content-center']">
          <span v-for="(member, index) in node.members" :key="index" :class="[`${baseCss}-member`, 'flex', 'flex-column', 'align-items-center']">
            <bc-avatar v-if="chart.avatars" v-bind="chart.avatarProps(member, node)" :class="[`${baseCss}-avatar`, 'mb-1']">{{ member.avatar || member.icon ? null : initialsOf(member.label) }}</bc-avatar>
            <span :class="[`${baseCss}-label`, 'font-bold']" v-text="member.label" />
            <span v-if="member.title" :class="[`${baseCss}-title`, 'text-xs', 'opacity-70']" v-text="member.title" />
          </span>
        </span>
      </template>
      <template v-else>
        <bc-avatar v-if="chart.avatars" v-bind="chart.avatarProps(node)" :class="[`${baseCss}-avatar`, 'mb-1']">{{ node.avatar || node.icon ? null : initialsOf(node.label) }}</bc-avatar>
        <span :class="[`${baseCss}-label`, 'font-bold']" v-text="node.label" />
        <span v-if="node.title" :class="[`${baseCss}-title`, 'text-xs', 'opacity-70']" v-text="node.title" />
      </template>
      <button
        v-if="chart.hasToggle(node)"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        :title="expanded ? chart.currentLabels.collapse : chart.currentLabels.expand"
        :class="[`${baseCss}-toggle`, 'border-round-full', 'flex', 'align-items-center', 'justify-content-center', 'text-xs']"
        @click.stop="chart.toggle(node.key)">
        <bc-icon v-if="loading" :name="chart.iconLoading" :provider="chart.iconProvider" :class="[`${baseCss}-loading-icon`]" />
        <span v-else-if="!expanded && node.children" v-text="node.children.length" />
        <bc-icon v-else :name="expanded ? chart.iconCollapse : chart.iconExpand" :provider="chart.iconProvider" :class="[`${baseCss}-toggle-icon`]" />
      </button>
    </div>
    <ul v-if="expanded" role="group" :class="[`${baseCss}-tree`]">
      <bc-org-chart-node
        v-for="(child, index) in node.children"
        :key="child.key"
        :node="child"
        :position="index + 1"
        :set-size="node.children.length" />
    </ul>
  </li>
</template>
<script>
import BcAvatar from '../avatar/avatar.vue'
import BcIcon from '../icon/icon.vue'

// renders the chart's node slot inside this node (a functional component, so the slot content is part of this render)
const NodeSlot = props => props.render(props.scope)
NodeSlot.props = [
  'render',
  'scope'
]

// one node of <bc-org-chart> and, recursively, its children; the chart keeps all the state (provide/inject)
export default {
  name: 'BcOrgChartNode',
  components: {
    BcAvatar,
    BcIcon,
    NodeSlot
  },
  inject: {
    chart: 'bcOrgChart'
  },
  computed: {
    baseCss () {
      return this.chart.baseCss
    },
    cardId () {
      return `${this.chart.id}-node-${this.node.index}`
    },
    expanded () {
      return this.chart.isExpanded(this.node)
    },
    hasChildren () {
      return !!this.node.children || this.node.lazy
    },
    loading () {
      return !!this.chart.loading[this.node.key]
    },
    selected () {
      return this.chart.currentSelected.has(this.node.key)
    },
    scope () {
      return this.chart.slotProps(this.node)
    }
  },
  props: {
    node: {
      type: Object,
      required: true
    },
    position: {
      type: Number,
      default: 1
    },
    setSize: {
      type: Number,
      default: 1
    }
  },
  methods: {
    initialsOf (label) {
      const words = label.trim().split(/\s+/).filter(word => word)
      return words.length ? (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase() : ''
    }
  }
}
</script>
