<template>
  <!-- one instance in the app, opened through the event bus; the menu is a popover anchored to an invisible point at the pointer -->
  <bc-container :class="componentCssClasses">
    <span :data-context-menu="id" :class="`${baseCss}-anchor`" :style="anchorStyle" aria-hidden="true" />
    <bc-popover
      ref="popover"
      trigger="manual"
      placement="bottom-start"
      :offset="2"
      :visible="Boolean(config)"
      :anchor="`[data-context-menu='${id}']`"
      :width="config && config.width ? config.width : '220px'"
      :elevation="elevation"
      :roundness="roundness"
      :z-index="zIndex"
      :class="[`${baseCss}-panel`, 'select-none']"
      @update:visible="!$event && hideContextMenu()">
      <bc-list hoverable divider v-if="config && config.items && config.items.length">
        <bc-list-item @click="onItemClick(item)" v-for="(item, index) in config.items" :key="index" :class="itemCssClasses(item)" :disabled="item.disabled" :inert="item.inert">
          <bc-list-item-icon v-if="config.leftIcons">
            <bc-icon v-if="item.iconLeft" :name="item.iconLeft" :provider="iconsProvider" />
          </bc-list-item-icon>
          <bc-list-item-content :class="[!config.leftIcons ? 'pl-2' : null, !config.rightIcons ? 'pr-2' : null]">
            <bc-list-item-content-title truncate v-if="item.title" :font-weight="fontWeightTitle" :font-size="fontSizeTitle">{{ item.title }}</bc-list-item-content-title>
            <bc-list-item-content-sub-title truncate v-if="item.subTitle" :font-weight="fontWeightSubTitle" :font-size="fontSizeSubTitle">{{ item.subTitle }}</bc-list-item-content-sub-title>
          </bc-list-item-content>
          <bc-list-item-icon v-if="config.rightIcons">
            <bc-icon v-if="item.iconRight" :name="item.iconRight" :provider="iconsProvider" />
          </bc-list-item-icon>
        </bc-list-item>
      </bc-list>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcList from '../list/list.vue'
import BcListItem from '../list-item/list-item.vue'
import BcListItemContent from '../list-item-content/list-item-content.vue'
import BcListItemContentSubTitle from '../list-item-content-sub-title/list-item-content-sub-title.vue'
import BcListItemContentTitle from '../list-item-content-title/list-item-content-title.vue'
import BcListItemIcon from '../list-item-icon/list-item-icon.vue'
import BcPopover from '../popover/popover.vue'

/**
 * config: {
 *   $event: PointerEvent,
 *   leftIcons: Boolean,
 *   rightIcons: Boolean,
 *   width: String,
 *   items: [{
 *     title: String,
 *     subTitle: String,
 *     iconLeft: String,
 *     iconRight: String,
 *     event: {
 *       name: String,
 *       data: null
 *     }
 *   }]
 * }
 */

export default {
  name: 'BcContextMenu',
  components: {
    BcContainer,
    BcIcon,
    BcList,
    BcListItem,
    BcListItemContent,
    BcListItemContentSubTitle,
    BcListItemContentTitle,
    BcListItemIcon,
    BcPopover
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-context-menu-${this.uuid()}`,
      baseCss: this.componentBaseCss('context-menu'),
      config: null,
      // the viewport point the menu opens at (the pointer)
      point: {x: 0, y: 0}
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    anchorStyle () {
      return {
        left: `${this.point.x}px`,
        top: `${this.point.y}px`
      }
    }
  },
  props: {
    elevation: {
      type: String,
      default: 'xl'
    },
    fontSizeSubTitle: {
      type: String,
      default: 'xs'
    },
    fontSizeTitle: {
      type: String,
      default: 'sm'
    },
    fontWeightSubTitle: {
      type: String,
      default: 'normal'
    },
    fontWeightTitle: {
      type: String,
      default: 'normal'
    },
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    roundness: {
      type: String,
      default: 'xl'
    },
    zIndex: {
      type: Number,
      default: 2000
    }
  },
  mounted () {
    this.bind()
  },
  beforeUnmount () {
    this.unbind()
  },
  methods: {
    bind () {
      this.getEmitter().on('bc-context-menu:show', this.showContextMenu)
    },
    unbind () {
      this.getEmitter().off('bc-context-menu:show', this.showContextMenu)
      this.stopScrollWatch()
    },
    // config.$event: the pointer event to open at; flipping and keeping the menu in the viewport is the popover's job
    showContextMenu (config) {
      const $event = config.$event || {}
      const point = {x: $event.clientX || 0, y: $event.clientY || 0}
      // a menu that is open (e.g. a second right click elsewhere) closes first and reopens a tick later at the new point
      if (this.config) {
        this.hideContextMenu()
      }
      this.$nextTick(() => {
        this.point = point
        this.config = config
        this.startScrollWatch()
      })
    },
    // scrolling closes the menu: its anchor is a fixed point, the menu would drift away from what was clicked
    startScrollWatch () {
      window.addEventListener('scroll', this.onScroll, {capture: true, passive: true})
    },
    stopScrollWatch () {
      window.removeEventListener('scroll', this.onScroll, {capture: true})
    },
    onScroll ($event) {
      const panel = this.$refs.popover?.getPanelElement()
      // scrolling inside the menu itself (a long list) keeps it open
      if (panel && $event.target instanceof Node && panel.contains($event.target)) {
        return
      }
      this.hideContextMenu()
    },
    itemCssClasses (item) {
      return [
        item.disabled || item.inert ? 'cursor-default' : 'cursor-pointer'
      ]
    },
    onItemClick (item) {
      const data = {item, $event: this.config.$event}
      this.getEmitter().emit(item.event.name, data)
      this.hideContextMenu()
    },
    hideContextMenu () {
      this.config = null
      this.stopScrollWatch()
    }
  }
}
</script>
<style>
/* the invisible point the menu is anchored to */
.bc-context-menu .bc-context-menu-anchor
{
  position: fixed;
  width: 0;
  height: 0;
  pointer-events: none;
}
</style>
