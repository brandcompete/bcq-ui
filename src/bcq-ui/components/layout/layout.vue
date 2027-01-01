 <template>
  <bc-container :class="componentCssClasses">
    <aside v-if="ifSlotsSidebarLeft" :id="`${id}-left`" :aria-label="currentLabels.sidebarLeft" :class="sidebarLeftCssClasses" :style="dragStyle('left')">
      <bc-container :class="[`${baseCss}-sidebar-inner`]">
        <bc-table-layout role="none" y-align="middle" equal-cells :class="[`${baseCss}-sidebar-toggle-row`]">
          <bc-table-layout-row role="none">
            <bc-table-layout-cell role="none" x-align="left" :class="['p-2']" v-if="ifSlotsSidebarLeftControls">
              <slot name="sidebar-left-controls" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" x-align="right" :class="[`${baseCss}-sidebar-toggle-icon-cell`, 'p-2']">
              <button type="button" :id="`${id}-left-toggle`" :aria-label="currentLabels.sidebarLeft" :aria-expanded="isOpenOrDragged('left') ? 'true' : 'false'" :aria-controls="`${id}-left`" :class="[`${baseCss}-toggle`, 'cursor-pointer']" @click="toggleSidebar('sidebarLeft')"><bc-icon :provider="iconsProvider" :name="sidebarLeftToggleIcon" /></button>
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
        <bc-container display="initial" :class="sidebarLeftSlotCssClasses">
          <slot name="sidebar-left" />
        </bc-container>
      </bc-container>
      <bc-reactive-style>
      .{{ baseCss }}-sidebar-left
      {
        z-index: {{ sidebarLeftInternal.zIndex }};
        width: {{ sidebarLeftInternal.width }}px;
        transform: {{ sidebarTransform('left') }};
      }
      </bc-reactive-style>
    </aside>
    <header v-if="ifSlotsHeader" :class="headerCssClasses">
      <!-- a fully collapsed sidebar (sidebars-collapsed-width 0) has no room for its toggle: it moves here.
      plain spans, so .bc-layout-header > .bc-container stays the slot's container -->
      <span v-if="sidebarLeftHidden" :class="[`${baseCss}-header-toggle`, 'p-2', 'flex-shrink-0']">
        <button type="button" :id="`${id}-left-header-toggle`" :aria-label="currentLabels.sidebarLeft" :aria-expanded="isOpenOrDragged('left') ? 'true' : 'false'" :aria-controls="`${id}-left`" :class="[`${baseCss}-toggle`, 'cursor-pointer']" @click="toggleSidebar('sidebarLeft')"><bc-icon :provider="iconsProvider" :name="sidebarLeftToggleIcon" /></button>
      </span>
      <bc-container :class="['p-2', 'flex-grow-1', 'min-w-0']">
        <slot name="header" />
      </bc-container>
      <span v-if="sidebarRightHidden" :class="[`${baseCss}-header-toggle`, 'p-2', 'flex-shrink-0']">
        <button type="button" :id="`${id}-right-header-toggle`" :aria-label="currentLabels.sidebarRight" :aria-expanded="isOpenOrDragged('right') ? 'true' : 'false'" :aria-controls="`${id}-right`" :class="[`${baseCss}-toggle`, 'cursor-pointer']" @click="toggleSidebar('sidebarRight')"><bc-icon :provider="iconsProvider" :name="sidebarRightToggleIcon" /></button>
      </span>
      <bc-reactive-style>
      .{{ baseCss }}-header
      {
        z-index: {{ headerInternal.zIndex }};
      }
      </bc-reactive-style>
    </header>
    <main v-if="ifSlotsMain" :class="mainCssClasses">
      <bc-container :class="[`${baseCss}-main-inner`, 'py-4', 'px-2', 'm-auto']">
        <slot name="main" />
      </bc-container>
      <bc-reactive-style v-if="!floatingSidebars">
      .{{ baseCss }}-main,
      .{{ baseCss }}-header,
      .{{ baseCss }}-footer
      {
        margin-left: {{ $slots['sidebar-left'] ? sidebarWidth('left') : 0 }}px;
        margin-right: {{ $slots['sidebar-right'] ? sidebarWidth('right') : 0 }}px;
      }
      </bc-reactive-style>
      <bc-reactive-style v-else>
      .{{ baseCss }}-floating-sidebars-blocker
      {
        z-index: {{ floatingSidebarsBlockerZIndex }};
      }
      .{{ baseCss }}-main,
      .{{ baseCss }}-header,
      .{{ baseCss }}-footer
      {
        margin-left: {{ $slots['sidebar-left'] && !sidebarLeftInternal.expanded ? sidebarsCollapsedWidthInternal : 0 }}px;
        margin-right: {{ $slots['sidebar-right'] && !sidebarRightInternal.expanded ? sidebarsCollapsedWidthInternal : 0 }}px;
      }
      .{{ baseCss }}-header,
      .{{ baseCss }}-footer
      {
        padding-left: {{ $slots['sidebar-left'] && sidebarLeftInternal.expanded ? sidebarsCollapsedWidthInternal : 0 }}px;
        padding-right: {{ $slots['sidebar-right'] && sidebarRightInternal.expanded ? sidebarsCollapsedWidthInternal : 0 }}px;
      }
      </bc-reactive-style>
      <bc-reactive-style>
      .{{ baseCss }}-main
      {
        margin-top: {{ headerHeight }}px;
        min-height: calc(100dvh - {{ headerHeight }}px);
      }
      .{{ baseCss }}-main .{{ baseCss }}-main-inner
      {
        max-width: {{ main.maxWidth }};
        min-width: {{ main.minWidth }};
      }
      </bc-reactive-style>
    </main>
    <aside v-if="ifSlotsSidebarRight" :id="`${id}-right`" :aria-label="currentLabels.sidebarRight" :class="sidebarRightCssClasses" :style="dragStyle('right')">
      <bc-container :class="[`${baseCss}-sidebar-inner`]">
        <bc-table-layout role="none" y-align="middle" equal-cells :class="[`${baseCss}-sidebar-toggle-row`]">
          <bc-table-layout-row role="none">
            <bc-table-layout-cell role="none" x-align="left" :class="[`${baseCss}-sidebar-toggle-icon-cell`, 'p-2']">
              <button type="button" :id="`${id}-right-toggle`" :aria-label="currentLabels.sidebarRight" :aria-expanded="isOpenOrDragged('right') ? 'true' : 'false'" :aria-controls="`${id}-right`" :class="[`${baseCss}-toggle`, 'cursor-pointer']" @click="toggleSidebar('sidebarRight')"><bc-icon :provider="iconsProvider" :name="sidebarRightToggleIcon" /></button>
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" x-align="left" :class="['p-2']" v-if="ifSlotsSidebarRightControls">
              <slot name="sidebar-right-controls" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
        <bc-container display="initial" :class="sidebarRightSlotCssClasses">
          <slot name="sidebar-right" />
        </bc-container>
      </bc-container>
      <bc-reactive-style>
      .{{ baseCss }}-sidebar-right
      {
        z-index: {{ sidebarRightInternal.zIndex }};
        width: {{ sidebarRightInternal.width }}px;
        transform: {{ sidebarTransform('right') }};
      }
      </bc-reactive-style>
    </aside>
    <footer v-if="ifSlotsFooter" :class="footerCssClasses">
      <bc-container :class="['p-2']">
        <slot name="footer" />
      </bc-container>
      <bc-reactive-style>
      .{{ baseCss }}-footer
      {
        z-index: {{ footerInternal.zIndex }};
      }
      </bc-reactive-style>
    </footer>
    <bc-reactive-style>
    .{{ baseCss }} .{{ baseCss }}-sidebar-toggle-icon-cell
    {
      width: {{ sidebarsCollapsedWidthInternal || toggleCellWidth }}px;
    }
    .{{ baseCss }} .{{ baseCss }}-sidebar-toggle-row
    {
      height: {{ headerHeight }}px;
    }
    .{{ baseCss }} .{{ baseCss }}-header
    {
      min-height: {{ headerHeight }}px;
    }
    .{{ baseCss }} .{{ baseCss }}-footer
    {
      min-height: {{ footerHeight }}px;
    }
    </bc-reactive-style>
    <bc-container :class="floatingSidebarsBlockerCssClasses" :style="floatingSidebarsBlockerStyle" @click="hideSidebars" v-if="sidebarLeftInternal && sidebarRightInternal" />
    <!-- invisible edge strips to grab a closed sidebar by: a closed sidebar has nothing at the edge to touch, and
    touches there would otherwise be left to the browser's back gesture -->
    <span v-if="showSwipeArea('left')" aria-hidden="true" :class="[`${baseCss}-swipe-area`, `${baseCss}-swipe-area-left`, 'fixed', 'left-0', 'bottom-0']" :style="swipeAreaStyle('left')" />
    <span v-if="showSwipeArea('right')" aria-hidden="true" :class="[`${baseCss}-swipe-area`, `${baseCss}-swipe-area-right`, 'fixed', 'right-0', 'bottom-0']" :style="swipeAreaStyle('right')" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

// width of the toggle icon cell when the sidebars collapse to nothing
// the sidebars' names (also of their toggle buttons, which announce whether they are expanded)
const DEFAULT_LABELS = {
  sidebarLeft: 'Left sidebar',
  sidebarRight: 'Right sidebar'
}
const TOGGLE_CELL_WIDTH = 42

// dragging the sidebars: the movement that decides between a drag and a scroll, how much more horizontal than
// vertical a drag must be, the screen edges left alone (iOS Safari and Android use edge swipes for going back),
// and the release speed (px/ms) that counts as a fling, which decides by its direction instead of the position
const DRAG_LOCK = 10
const SWIPE_RATIO = 1.2
const SWIPE_EDGE = 20
// width (px) of the invisible strips at the screen edges a closed sidebar can be pulled from
const SWIPE_AREA_WIDTH = 16
const FLING_VELOCITY = 0.3
// a finger resting this long (ms) before lifting isn't flinging
const FLING_PAUSE = 100

// swipes starting on these are meant for them, not for the sidebars
const SWIPE_IGNORED = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-no-swipe]'

const isHorizontallyScrollable = element => {
  const overflowX = getComputedStyle(element).overflowX
  return (overflowX === 'auto' || overflowX === 'scroll') && element.scrollWidth > element.clientWidth
}

export default {
  name: 'BcLayout',
  components: {
    BcContainer,
    BcIcon,
    BcReactiveStyle,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-layout-${this.uuid()}`,
      baseCss: this.componentBaseCss('layout'),
      sidebarLeftInternal: null,
      sidebarRightInternal: null,
      mainInternal: null,
      headerInternal: null,
      footerInternal: null,
      sidebarsCollapsedWidthInternal: null,
      toggleCellWidth: TOGGLE_CELL_WIDTH,
      swipeStart: null,
      // the sidebar following the finger: { side, opening, min, max, width }
      drag: null
    }
  },
  props: {
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    sidebarsCollapsedWidth: {
      type: Number,
      default: 0
    },
    floatingSidebars: {
      type: Boolean,
      default: false
    },
    floatingSidebarsBlockerBlur: {
      type: Boolean,
      default: true
    },
    headerHeight: {
      type: Number,
      default: 42
    },
    footerHeight: {
      type: Number,
      default: 42
    },
    sidebarLeft: {
      type: Object,
      default () {
        return {
          width: 260,
          elevation: 'none',
          iconOpen: 'menu-close',
          iconClose: 'menu-open',
          expanded: true,
          zIndex: 900,
          overflow: 'auto'
        }
      }
    },
    sidebarRight: {
      type: Object,
      default () {
        return {
          width: 260,
          elevation: 'none',
          iconOpen: 'menu-open',
          iconClose: 'menu-close',
          expanded: true,
          zIndex: 900,
          overflow: 'auto'
        }
      }
    },
    swipeSidebars: {
      type: Boolean,
      default: true
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    main: {
      type: Object,
      default () {
        return {
          maxWidth: '960px',
          minWidth: '200px'
        }
      }
    },
    header: {
      type: Object,
      default () {
        return {
          elevation: 'none',
          zIndex: 800
        }
      }
    },
    footer: {
      type: Object,
      default () {
        return {
          elevation: 'none',
          zIndex: 800
        }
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
    floatingSidebarsBlockerZIndex () {
      const sidebarLeftInternal = this.sidebarLeftInternal
      const sidebarRightInternal = this.sidebarRightInternal
      let zIndex = 0
      if (sidebarLeftInternal) {
        zIndex += sidebarLeftInternal.zIndex
      }
      if (sidebarRightInternal) {
        zIndex += sidebarRightInternal.zIndex
      }
      return zIndex / 2 - 10
    },
    // while a floating sidebar is dragged, the blocker fades with it
    floatingSidebarsBlockerStyle () {
      const drag = this.drag
      if (!drag || !this.floatingSidebars || drag.max <= drag.min) {
        return null
      }
      return { opacity: (drag.width - drag.min) / (drag.max - drag.min) }
    },
    // a sidebar without a slot isn't there, whatever its expanded (true by default) says
    hasOpenSidebar () {
      return Boolean(
        (this.$slots['sidebar-left'] && this.sidebarLeftInternal.expanded) ||
        (this.$slots['sidebar-right'] && this.sidebarRightInternal.expanded)
      )
    },
    floatingSidebarsBlockerCssClasses () {
      return [
        `${this.baseCss}-floating-sidebars-blocker`,
        this.floatingSidebars && this.hasOpenSidebar ? 'opacity-100' : ['opacity-0', 'pointer-events-none'],
        // not while dragged: it fades with the sidebar
        (this.floatingSidebars && this.hasOpenSidebar) || this.floatingSidebarsBlockerStyle ? null : `${this.baseCss}-floating-sidebars-blocker-hidden`,
        this.floatingSidebarsBlockerBlur ? `${this.baseCss}-floating-sidebars-blocker-blur` : null,
        'fixed',
        'left-0',
        'top-0',
        'right-0',
        'bottom-0'
      ]
    },
    sidebarLeftToggleIcon () {
      const sidebarLeftInternal = this.sidebarLeftInternal
      return sidebarLeftInternal[sidebarLeftInternal.expanded ? 'iconClose' : 'iconOpen']
    },
    sidebarRightToggleIcon () {
      const sidebarRightInternal = this.sidebarRightInternal
      return sidebarRightInternal[sidebarRightInternal.expanded ? 'iconClose' : 'iconOpen']
    },
    ifSlotsFooter () {
      return this.$slots['footer'] && this.footerInternal
    },
    ifSlotsSidebarRightControls () {
      return this.$slots['sidebar-right-controls'] && this.isOpenOrDragged('right')
    },
    ifSlotsSidebarRight () {
      return this.$slots['sidebar-right'] && this.sidebarRightInternal
    },
    // without a header slot the header still renders when it has to hold a sidebar toggle
    ifSlotsHeader () {
      return (this.$slots['header'] || this.sidebarLeftHidden || this.sidebarRightHidden) && this.headerInternal
    },
    // collapsed to nothing: the sidebar's toggle is shown in the header instead
    sidebarLeftHidden () {
      return Boolean(this.$slots['sidebar-left'] && this.sidebarLeftInternal && !this.isOpenOrDragged('left') && !this.sidebarsCollapsedWidthInternal)
    },
    sidebarRightHidden () {
      return Boolean(this.$slots['sidebar-right'] && this.sidebarRightInternal && !this.isOpenOrDragged('right') && !this.sidebarsCollapsedWidthInternal)
    },
    ifSlotsSidebarLeftControls () {
      return this.$slots['sidebar-left-controls'] && this.isOpenOrDragged('left')
    },
    ifSlotsSidebarLeft () {
      return this.$slots['sidebar-left'] && this.sidebarLeftInternal
    },
    ifSlotsMain () {
      return this.$slots['main'] && this.mainInternal && this.sidebarLeftInternal && this.sidebarRightInternal && this.headerInternal
    },
    sidebarRightCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-sidebar`,
        `${baseCss}-sidebar-right`,
        'cursor-default',
        'fixed',
        'top-0',
        'right-0',
        'bottom-0',
        'h-device',
        `shadow-${this.sidebarRightInternal.elevation}`,
        this.sidebarRightHidden ? `${baseCss}-sidebar-hidden` : null
      ]
    },
    sidebarRightSlotCssClasses () {
      const sidebarRightInternal = this.sidebarRightInternal
      return [
        `${this.baseCss}-sidebar-slot`,
        this.isOpenOrDragged('right') ? null : 'hidden',
        `overflow-${sidebarRightInternal.overflow}`,
        'p-2'
      ]
    },
    mainCssClasses () {
      return [
        `${this.baseCss}-main`,
        'cursor-default'
      ]
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.floatingSidebars ? `${baseCss}-floating-sidebars` : null,
        this.swipeSidebars ? `${baseCss}-swipe` : null,
        this.drag ? `${baseCss}-dragging` : null
      ]
    },
    sidebarLeftCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-sidebar`,
        `${baseCss}-sidebar-left`,
        'cursor-default',
        'fixed',
        'top-0',
        'left-0',
        'bottom-0',
        'h-device',
        `shadow-${this.sidebarLeftInternal.elevation}`,
        this.sidebarLeftHidden ? `${baseCss}-sidebar-hidden` : null
      ]
    },
    sidebarLeftSlotCssClasses () {
      const sidebarLeftInternal = this.sidebarLeftInternal
      return [
        `${this.baseCss}-sidebar-slot`,
        this.isOpenOrDragged('left') ? null : 'hidden',
        `overflow-${sidebarLeftInternal.overflow}`,
        'p-2'
      ]
    },
    headerCssClasses () {
      return [
        `${this.baseCss}-header`,
        'cursor-default',
        `shadow-${this.headerInternal.elevation}`,
        'flex',
        'align-items-center',
        'fixed',
        'top-0',
        'left-0',
        'right-0'
      ]
    },
    footerCssClasses () {
      return [
        `${this.baseCss}-footer`,
        `shadow-${this.footerInternal.elevation}`,
        'cursor-default',
        'fixed',
        'bottom-0',
        'left-0',
        'right-0'
      ]
    }
  },
  // not in mounted(), which doesn't run on a server: the layout would render empty there
  created () {
    this.init()
  },
  mounted () {
    this.$el.addEventListener('touchstart', this.onTouchStart, { passive: true })
  },
  beforeUnmount () {
    this.$el.removeEventListener('touchstart', this.onTouchStart)
    this.unbindTouch()
  },
  methods: {
    init () {
      this.sidebarLeftInternal = this.sidebarLeft
      this.sidebarRightInternal = this.sidebarRight
      this.mainInternal = this.main
      this.headerInternal = this.header
      this.footerInternal = this.footer
      this.sidebarsCollapsedWidthInternal = this.sidebarsCollapsedWidth
    },
    // a one-finger touch that may become a swipe: not near the screen edges, not on form fields or content
    // that scrolls sideways itself
    onTouchStart ($event) {
      this.swipeStart = null
      if (!this.swipeSidebars || $event.touches.length !== 1) {
        return
      }
      const touch = $event.touches[0]
      let element = $event.target instanceof Element ? $event.target : null
      // the sidebar toggles and the swipe areas sit at the screen edges, where drags are otherwise ignored
      const onToggle = Boolean(element && element.closest(`.${this.baseCss}-header-toggle, .${this.baseCss}-sidebar-toggle-icon-cell, .${this.baseCss}-swipe-area`))
      if (!onToggle && (touch.clientX < SWIPE_EDGE || touch.clientX > window.innerWidth - SWIPE_EDGE)) {
        return
      }
      if (element && element.closest(SWIPE_IGNORED)) {
        return
      }
      while (element && element !== this.$el) {
        if (isHorizontallyScrollable(element)) {
          return
        }
        element = element.parentElement
      }
      this.swipeStart = { x: touch.clientX, y: touch.clientY }
      this.bindTouch($event.target)
    },
    // the rest of a touch is dispatched to the element it started on, even once that is removed from the page
    // (e.g. a header toggle, gone as soon as its sidebar opens), where it no longer bubbles up to the root: so the
    // listeners go on that element. touchmove isn't passive: a sidebar drag stops the page from scrolling
    bindTouch (target) {
      this.unbindTouch()
      this.touchTarget = target
      target.addEventListener('touchmove', this.onTouchMove, { passive: false })
      target.addEventListener('touchend', this.onTouchEnd, { passive: true })
      target.addEventListener('touchcancel', this.onTouchCancel, { passive: true })
    },
    unbindTouch () {
      const target = this.touchTarget
      if (target) {
        target.removeEventListener('touchmove', this.onTouchMove)
        target.removeEventListener('touchend', this.onTouchEnd)
        target.removeEventListener('touchcancel', this.onTouchCancel)
      }
      this.touchTarget = null
    },
    // the first DRAG_LOCK px decide: mostly horizontal starts a drag of the sidebar the direction moves, anything
    // else is left to the page (scrolling); while dragging, the sidebar's width follows the finger
    onTouchMove ($event) {
      const start = this.swipeStart
      if (!start || $event.touches.length !== 1) {
        return
      }
      const touch = $event.touches[0]
      const deltaX = touch.clientX - start.x
      const deltaY = touch.clientY - start.y
      if (!this.drag) {
        if (Math.abs(deltaX) < DRAG_LOCK && Math.abs(deltaY) < DRAG_LOCK) {
          return
        }
        const drag = Math.abs(deltaX) >= Math.abs(deltaY) * SWIPE_RATIO ? this.dragTarget(deltaX > 0 ? 'right' : 'left') : null
        if (!drag) {
          this.swipeStart = null
          return
        }
        // measured from here, so the sidebar doesn't jump by the lock distance
        start.x = touch.clientX
        this.drag = drag
        // a selection started by the touch (e.g. on a header icon) would take over the gesture
        const selection = window.getSelection && window.getSelection()
        if (selection) {
          selection.removeAllRanges()
        }
      }
      if ($event.cancelable) {
        $event.preventDefault()
      }
      const drag = this.drag
      const moved = touch.clientX - start.x
      // the distance towards the sidebar's own edge closes it, away from it opens it
      const outwards = drag.side === 'left' ? moved : -moved
      const width = (drag.opening ? drag.min : drag.max) + outwards
      drag.width = Math.min(drag.max, Math.max(drag.min, width))
      start.samples = [...(start.samples || []).slice(-4), { x: touch.clientX, time: $event.timeStamp }]
    },
    onTouchEnd ($event) {
      const start = this.swipeStart
      const drag = this.drag
      this.swipeStart = null
      if (!$event.touches.length) {
        this.unbindTouch()
      }
      if (!drag) {
        return
      }
      // a fling decides by its direction, a slow release by how far the sidebar is open
      const samples = (start && start.samples) || []
      const first = samples[0]
      const last = samples[samples.length - 1]
      const resting = !last || $event.timeStamp - last.time > FLING_PAUSE
      const velocity = !resting && last.time > first.time ? (last.x - first.x) / (last.time - first.time) : 0
      const outwardsVelocity = drag.side === 'left' ? velocity : -velocity
      let open = drag.width - drag.min > (drag.max - drag.min) / 2
      if (Math.abs(outwardsVelocity) > FLING_VELOCITY) {
        open = outwardsVelocity > 0
      }
      this[drag.side === 'left' ? 'sidebarLeftInternal' : 'sidebarRightInternal'].expanded = open
      // in the same update as expanded: the transitions (back with the dragging class gone) run from the dragged width
      this.drag = null
    },
    onTouchCancel () {
      this.swipeStart = null
      this.drag = null
      this.unbindTouch()
    },
    // a drag first closes the open sidebar it pushes back, otherwise opens the one it pulls in
    dragTarget (direction) {
      const left = this.$slots['sidebar-left'] ? this.sidebarLeftInternal : null
      const right = this.$slots['sidebar-right'] ? this.sidebarRightInternal : null
      const [closing, opening] = direction === 'right' ? [right, left] : [left, right]
      const make = (sidebar, isOpening) => ({
        side: sidebar === left ? 'left' : 'right',
        opening: isOpening,
        min: this.sidebarsCollapsedWidthInternal || 0,
        max: sidebar.width,
        width: isOpening ? this.sidebarsCollapsedWidthInternal || 0 : sidebar.width
      })
      if (closing && closing.expanded) {
        return make(closing, false)
      }
      if (opening && !opening.expanded) {
        return make(opening, true)
      }
      return null
    },
    showSwipeArea (side) {
      const sidebar = side === 'left' ? this.sidebarLeftInternal : this.sidebarRightInternal
      return Boolean(this.swipeSidebars && sidebar && this.$slots[`sidebar-${side}`] && !this.isOpenOrDragged(side))
    },
    // below the header (its icons stay tappable), just under the sidebar
    swipeAreaStyle (side) {
      const sidebar = side === 'left' ? this.sidebarLeftInternal : this.sidebarRightInternal
      return {
        top: `${this.headerHeight}px`,
        width: `${SWIPE_AREA_WIDTH}px`,
        zIndex: sidebar.zIndex - 1
      }
    },
    isOpenOrDragged (side) {
      const sidebar = side === 'left' ? this.sidebarLeftInternal : this.sidebarRightInternal
      return Boolean((sidebar && sidebar.expanded) || (this.drag && this.drag.side === side))
    },
    // the current width: the dragged one, else expanded or collapsed
    sidebarWidth (side) {
      if (this.drag && this.drag.side === side) {
        return this.drag.width
      }
      const sidebar = side === 'left' ? this.sidebarLeftInternal : this.sidebarRightInternal
      return sidebar.expanded ? sidebar.width : this.sidebarsCollapsedWidthInternal
    },
    // a sidebar keeps its full width and slides out (its content doesn't reflow while it moves, and a transform is
    // animated without layout): shifted outwards by the part that isn't shown; dragged: by the dragged width
    sidebarTransform (side, dragged = false) {
      const sidebar = side === 'left' ? this.sidebarLeftInternal : this.sidebarRightInternal
      const shown = dragged ? this.drag.width : (sidebar.expanded ? sidebar.width : this.sidebarsCollapsedWidthInternal)
      const shift = Math.max(0, sidebar.width - shown)
      return shift ? `translateX(${side === 'left' ? -shift : shift}px)` : 'none'
    },
    // inline, beating the reactive style's transform, so a drag doesn't rewrite the style sheet on every move
    dragStyle (side) {
      return this.drag && this.drag.side === side ? { transform: this.sidebarTransform(side, true) } : null
    },
    toggleSidebar (sidebar) {
      const side = sidebar === 'sidebarLeft' ? 'left' : 'right'
      const hadFocus = [`${this.id}-${side}-toggle`, `${this.id}-${side}-header-toggle`].includes(document.activeElement && document.activeElement.id)
      this[`${sidebar}Internal`].expanded = !this[`${sidebar}Internal`].expanded
      // a hidden sidebar's toggle is in the header: the focus follows the toggle that is shown
      if (hadFocus) {
        this.$nextTick(() => {
          const toggle = document.getElementById(`${this.id}-${side}-${this[`${sidebar}Hidden`] ? 'header-toggle' : 'toggle'}`)
          if (toggle) {
            toggle.focus()
          }
        })
      }
    },
    hideSidebars () {
      const sidebarLeftInternal = this.sidebarLeftInternal
      const sidebarRightInternal = this.sidebarRightInternal
      if (sidebarLeftInternal) {
        sidebarLeftInternal.expanded = false
      }
      if (sidebarRightInternal) {
        sidebarRightInternal.expanded = false
      }
    }
  }
}
</script>
<style>
/* the sidebar toggles: only the icon shows */
.bc-layout .bc-layout-toggle
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-layout .bc-layout-toggle:focus-visible
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}

.bc-layout .bc-layout-sidebar
{
  overflow: hidden;
  transition: transform var(--sidebars-easing);
}

/* horizontal touch moves belong to the sidebar drag, not the browser (which would take the touch over and stop
   it): only vertical scrolling and pinch zoom stay native. Elements scrolling sideways keep their own scrolling,
   the browser only looks up to the nearest scroll container */
.bc-layout.bc-layout-swipe
{
  touch-action: pan-y pinch-zoom;
}

/* slid out completely (collapsed to 0): no border line or shadow at the edge, and hidden once the transition ends
   (visibility stays visible while it runs). Only closing animates visibility: an opening sidebar is visible at once,
   as toggleSidebar() moves the focus into it, which a hidden element can't take */
.bc-layout .bc-layout-sidebar.bc-layout-sidebar-hidden
{
  border-width: 0;
  overflow: hidden;
  transition: transform var(--sidebars-easing), visibility var(--sidebars-easing);
  visibility: hidden;
}

.bc-layout:not(.bc-layout-floating-sidebars) .bc-layout-main,
.bc-layout .bc-layout-header,
.bc-layout .bc-layout-footer
{
  transition: margin var(--sidebars-easing);
}

.bc-layout .bc-layout-floating-sidebars-blocker
{
  transition: opacity var(--sidebars-easing), visibility var(--sidebars-easing);
}

/* not only transparent: chrome would still take it for what a finger touches, and ignore the listeners below it that
   keep the page from scrolling */
.bc-layout .bc-layout-floating-sidebars-blocker-hidden
{
  visibility: hidden;
}

/* while dragging nothing under the finger (header icons, links, text) starts a selection, a callout or a link drag,
   which would take the touch over and stop the drag; only while dragging, so long-press selection still works */
.bc-layout.bc-layout-dragging,
.bc-layout.bc-layout-dragging *
{
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-user-drag: none;
}

/* the edge strips to pull a closed sidebar from: only with a touch screen, a mouse would just find them blocking
   clicks at the page's edges */
.bc-layout .bc-layout-swipe-area
{
  display: none;
  background: transparent;
}

@media (any-pointer: coarse)
{
  .bc-layout .bc-layout-swipe-area
  {
    display: block;
  }
}

/* no sliding for those who ask their system for less motion */
@media (prefers-reduced-motion: reduce)
{
  .bc-layout .bc-layout-sidebar,
  .bc-layout .bc-layout-sidebar.bc-layout-sidebar-hidden,
  .bc-layout:not(.bc-layout-floating-sidebars) .bc-layout-main,
  .bc-layout .bc-layout-header,
  .bc-layout .bc-layout-footer,
  .bc-layout .bc-layout-floating-sidebars-blocker
  {
    transition: none;
  }
}

/* the dragged sidebar and what follows it move with the finger, not behind it */
.bc-layout.bc-layout-dragging .bc-layout-sidebar,
.bc-layout.bc-layout-dragging .bc-layout-main,
.bc-layout.bc-layout-dragging .bc-layout-header,
.bc-layout.bc-layout-dragging .bc-layout-footer,
.bc-layout.bc-layout-dragging .bc-layout-floating-sidebars-blocker
{
  transition: none;
}

/* as tall as the header (the reactive style), so the toggles in both line up; a table's height is a minimum: taller
   controls still fit */
.bc-layout .bc-layout-sidebar-toggle-row
{
  flex: none;
}

/* the toggle row on top, the slot takes the rest of the sidebar's height, however tall the row is */
.bc-layout .bc-layout-sidebar-inner
{
  display: flex;
  flex-direction: column;
  height: 100%;
}

.bc-layout .bc-layout-sidebar-slot
{
  flex: 1 1 auto;
  min-height: 0;
}

.bc-layout .bc-layout-sidebar-left
{
  background: var(--bg-sidebar-left-light);
  color: var(--text-sidebar-left-light);
  border-right: solid 1px var(--border-sidebar-left-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-sidebar-left
{
  background: var(--bg-sidebar-left-dark);
  color: var(--text-sidebar-left-dark);
  border-right-color: var(--border-sidebar-left-dark);
}

.bc-layout .bc-layout-sidebar-right
{
  background: var(--bg-sidebar-right-light);
  color: var(--text-sidebar-right-light);
  border-left: solid 1px var(--border-sidebar-right-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-sidebar-right
{
  background: var(--bg-sidebar-right-dark);
  color: var(--text-sidebar-right-dark);
  border-left-color: var(--border-sidebar-right-dark);
}

.bc-layout .bc-layout-main
{
  background: var(--bg-main-light);
  color: var(--text-main-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-main
{
  background: var(--bg-main-dark);
  color: var(--text-main-dark);
}

.bc-layout .bc-layout-header
{
  background: var(--bg-header-light);
  color: var(--text-header-light);
  border-bottom: solid 1px var(--border-header-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-header
{
  background: var(--bg-header-dark);
  color: var(--text-header-dark);
  border-bottom-color: var(--border-header-dark);
}

.bc-layout .bc-layout-footer
{
  background: var(--bg-footer-light);
  color: var(--text-footer-light);
  border-top: solid 1px var(--border-footer-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-footer
{
  background: var(--bg-footer-dark);
  color: var(--text-footer-dark);
  border-top-color: var(--border-footer-dark);
}

.bc-layout  .bc-layout-floating-sidebars-blocker.bc-layout-floating-sidebars-blocker-blur
{
  backdrop-filter: var(--backdrop-blur);
}

.bc-layout .bc-layout-floating-sidebars-blocker
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-layout .bc-layout-floating-sidebars-blocker
{
  background: var(--semi-transparent-dark);
}
</style>
