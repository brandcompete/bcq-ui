<template>
  <bc-list
    role="list"
    :class="[baseCss]"
    :clickable="clickable"
    :disabled="disabled"
    :divider="divider"
    :elevation="elevation"
    :hoverable="hoverable"
    :inert="inert"
    :max-height="maxHeight">
    <list-items :name="`${baseCss}-item`">
      <slot />
    </list-items>
  </bc-list>
</template>
<script>
import { TransitionGroup, cloneVNode, getTransitionRawChildren, h } from 'vue'
import methods from '../../mixins/methods'
import BcList from '../list/list.vue'

// a transition group (added and removed items unfold and collapse) whose children don't have to be keyed: items written
// out in the template get a key of their own
const ListItems = (props, { slots }) => h(TransitionGroup, { name: props.name }, () => {
  let count = 0
  return getTransitionRawChildren(slots.default ? slots.default() : []).map(child => {
    if (child.key != null) {
      return child
    }
    count += 1
    return cloneVNode(child, { key: `bc-static-${count}` })
  })
})

ListItems.props = ['name']

export default {
  name: 'BcSwipeableList',
  components: {
    BcList,
    ListItems
  },
  mixins: [
    methods
  ],
  // the items read the list's settings and report to it
  provide () {
    return {
      bcSwipeableList: this
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('swipeable-list')
    }
  },
  emits: [
    'action',
    'swipe-left',
    'swipe-right'
  ],
  props: {
    clickable: {
      type: Boolean,
      default: false
    },
    closeOnAction: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    divider: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fullSwipe: {
      type: Boolean,
      default: false
    },
    hoverable: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    maxHeight: {
      type: String
    },
    mouseDrag: {
      type: Boolean,
      default: true
    },
    swipeLeft: {
      type: [Object, Array],
      default: null
    },
    swipeRight: {
      type: [Object, Array],
      default: null
    },
    trackpadSwipe: {
      type: Boolean,
      default: true
    }
  },
  created () {
    // the item showing its actions, one at a time; not reactive, nothing renders from it
    this.openedItem = null
  },
  methods: {
    // called by the items
    onItemOpened (item) {
      const previous = this.openedItem
      this.openedItem = item
      if (previous && previous !== item) {
        previous.close()
      }
    },
    onItemClosed (item) {
      if (this.openedItem === item) {
        this.openedItem = null
      }
    },
    // public: hides the actions of the opened item
    close () {
      if (this.openedItem) {
        this.openedItem.close()
      }
    }
  }
}
</script>
<style>
/* bc-list draws its divider on the bc-list-item, here the only one in its own table */
.bc-list.bc-list-divider .bc-swipeable-list-item:not(:last-child)
{
  border-bottom: solid 1px var(--border-color-light);
}

.bc-app-theme-dark .bc-list.bc-list-divider .bc-swipeable-list-item:not(:last-child)
{
  border-bottom-color: var(--border-color-dark);
}
</style>
