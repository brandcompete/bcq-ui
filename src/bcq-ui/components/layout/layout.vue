 <template>
  <bc-container :class="componentCssClasses">
    <aside v-if="ifSlotsSidebarLeft" :class="sidebarLeftCssClasses">
      <bc-container>
        <bc-table-layout y-align="middle" equal-cells>
          <bc-table-layout-row>
            <bc-table-layout-cell x-align="left" :class="['p-2']" v-if="ifSlotsSidebarLeftControls">
              <slot name="sidebar-left-controls" />
            </bc-table-layout-cell>
            <bc-table-layout-cell x-align="right" :class="[`${baseCss}-sidebar-toggle-icon-cell`, 'p-2']">
              <bc-icon @click="toggleSidebar('sidebarLeft')" :provider="iconsProvider" :name="sidebarLeftToggleIcon" :class="['cursor-pointer']" />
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
        width: {{ sidebarLeftInternal.expanded ? sidebarLeftInternal.width : sidebarsCollapsedWidthInternal }}px;
      }
      </bc-reactive-style>
    </aside>
    <header v-if="ifSlotsHeader" :class="headerCssClasses">
      <!-- a fully collapsed sidebar (sidebars-collapsed-width 0) has no room for its toggle: it moves here.
      plain spans, so .bc-layout-header > .bc-container stays the slot's container -->
      <span v-if="sidebarLeftHidden" :class="[`${baseCss}-header-toggle`, 'p-2', 'flex-shrink-0']">
        <bc-icon @click="toggleSidebar('sidebarLeft')" :provider="iconsProvider" :name="sidebarLeftToggleIcon" :class="['cursor-pointer']" />
      </span>
      <bc-container :class="['p-2', 'flex-grow-1', 'min-w-0']">
        <slot name="header" />
      </bc-container>
      <span v-if="sidebarRightHidden" :class="[`${baseCss}-header-toggle`, 'p-2', 'flex-shrink-0']">
        <bc-icon @click="toggleSidebar('sidebarRight')" :provider="iconsProvider" :name="sidebarRightToggleIcon" :class="['cursor-pointer']" />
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
        margin-left: {{ sidebarLeftInternal.expanded ? sidebarLeftInternal.width : $slots['sidebar-left'] ? sidebarsCollapsedWidthInternal : 0 }}px;
        margin-right: {{ sidebarRightInternal.expanded ? sidebarRightInternal.width : $slots['sidebar-right'] ? sidebarsCollapsedWidthInternal : 0 }}px;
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
    <aside v-if="ifSlotsSidebarRight" :class="sidebarRightCssClasses">
      <bc-container>
        <bc-table-layout y-align="middle" equal-cells>
          <bc-table-layout-row>
            <bc-table-layout-cell x-align="left" :class="[`${baseCss}-sidebar-toggle-icon-cell`, 'p-2']">
              <bc-icon @click="toggleSidebar('sidebarRight')" :provider="iconsProvider" :name="sidebarRightToggleIcon" :class="['cursor-pointer']" />
            </bc-table-layout-cell>
            <bc-table-layout-cell x-align="left" :class="['p-2']" v-if="ifSlotsSidebarRightControls">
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
        width: {{ sidebarRightInternal.expanded ? sidebarRightInternal.width : sidebarsCollapsedWidthInternal }}px;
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
    .{{ baseCss }} .{{ baseCss }}-header
    {
      min-height: {{ headerHeight }}px;
    }
    .{{ baseCss }} .{{ baseCss }}-footer
    {
      min-height: {{ footerHeight }}px;
    }
    </bc-reactive-style>
    <bc-container :class="floatingSidebarsBlockerCssClasses" @click="hideSidebars" v-if="sidebarLeftInternal && sidebarRightInternal" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'

// width of the toggle icon cell when the sidebars collapse to nothing
const TOGGLE_CELL_WIDTH = 42

// swipe gestures: the shortest swipe, how much more horizontal than vertical it must be, and the screen edges
// left alone (iOS Safari and Android use edge swipes for going back)
const SWIPE_DISTANCE = 50
const SWIPE_RATIO = 1.5
const SWIPE_EDGE = 20

// swipes starting on these are meant for them, not for the sidebars
const SWIPE_IGNORED = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-no-swipe]'

const isHorizontallyScrollable = element => {
  const overflowX = getComputedStyle(element).overflowX
  return (overflowX === 'auto' || overflowX === 'scroll') && element.scrollWidth > element.clientWidth
}

export default {
  name: 'BcLayout',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('layout'),
      sidebarLeftInternal: null,
      sidebarRightInternal: null,
      mainInternal: null,
      headerInternal: null,
      footerInternal: null,
      sidebarsCollapsedWidthInternal: null,
      toggleCellWidth: TOGGLE_CELL_WIDTH,
      swipeStart: null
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
    floatingSidebarsBlockerCssClasses () {
      return [
        `${this.baseCss}-floating-sidebars-blocker`,
        this.floatingSidebars && (this.sidebarLeftInternal.expanded || this.sidebarRightInternal.expanded) ? 'opacity-100' : ['opacity-0', 'pointer-events-none'],
        this.floatingSidebarsBlockerBlur ? `${this.baseCss}-floating-sidebars-blocker-blur` : null,
        'fixed',
        'left-0',
        'top-0',
        'right-0',
        'bottom-0',
        'h-dvh-full'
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
      return this.$slots['sidebar-right-controls'] && this.sidebarRightInternal.expanded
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
      return Boolean(this.$slots['sidebar-left'] && this.sidebarLeftInternal && !this.sidebarLeftInternal.expanded && !this.sidebarsCollapsedWidthInternal)
    },
    sidebarRightHidden () {
      return Boolean(this.$slots['sidebar-right'] && this.sidebarRightInternal && !this.sidebarRightInternal.expanded && !this.sidebarsCollapsedWidthInternal)
    },
    ifSlotsSidebarLeftControls () {
      return this.$slots['sidebar-left-controls'] && this.sidebarLeftInternal.expanded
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
        'h-dvh-full',
        `shadow-${this.sidebarRightInternal.elevation}`,
        this.sidebarRightHidden ? `${baseCss}-sidebar-hidden` : null
      ]
    },
    sidebarRightSlotCssClasses () {
      const sidebarRightInternal = this.sidebarRightInternal
      return [
        `${this.baseCss}-sidebar-slot`,
        sidebarRightInternal.expanded ? null : 'hidden',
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
        'h-dvh-full'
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
        'h-dvh-full',
        `shadow-${this.sidebarLeftInternal.elevation}`,
        this.sidebarLeftHidden ? `${baseCss}-sidebar-hidden` : null
      ]
    },
    sidebarLeftSlotCssClasses () {
      const sidebarLeftInternal = this.sidebarLeftInternal
      return [
        `${this.baseCss}-sidebar-slot`,
        sidebarLeftInternal.expanded ? null : 'hidden',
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
  mounted () {
    this.init()
    this.$el.addEventListener('touchstart', this.onTouchStart, { passive: true })
    this.$el.addEventListener('touchend', this.onTouchEnd, { passive: true })
    this.$el.addEventListener('touchcancel', this.onTouchCancel, { passive: true })
  },
  beforeUnmount () {
    this.$el.removeEventListener('touchstart', this.onTouchStart)
    this.$el.removeEventListener('touchend', this.onTouchEnd)
    this.$el.removeEventListener('touchcancel', this.onTouchCancel)
  },
  methods: {
    init () {
      this.sidebarLeftInternal = this.sidebarLeft
      this.sidebarRightInternal = this.sidebarRight
      this.mainInternal = this.main
      this.headerInternal = this.header
      this.footerInternal = this.footer
      this.sidebarsCollapsedWidthInternal = this.sidebarsCollapsedWidth
      if (!this.$slots['sidebar-left']) {
        this.sidebarLeftInternal.width = 0
      }
      if (!this.$slots['sidebar-right']) {
        this.sidebarRightInternal.width = 0
      }
    },
    // a one-finger touch that may become a swipe: not near the screen edges, not on form fields or content
    // that scrolls sideways itself
    onTouchStart ($event) {
      this.swipeStart = null
      if (!this.swipeSidebars || $event.touches.length !== 1) {
        return
      }
      const touch = $event.touches[0]
      if (touch.clientX < SWIPE_EDGE || touch.clientX > window.innerWidth - SWIPE_EDGE) {
        return
      }
      let element = $event.target instanceof Element ? $event.target : null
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
    },
    onTouchEnd ($event) {
      const start = this.swipeStart
      this.swipeStart = null
      if (!start || $event.touches.length || !$event.changedTouches.length) {
        return
      }
      const touch = $event.changedTouches[0]
      const deltaX = touch.clientX - start.x
      const deltaY = touch.clientY - start.y
      if (Math.abs(deltaX) < SWIPE_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY) * SWIPE_RATIO) {
        return
      }
      this.swipe(deltaX > 0 ? 'right' : 'left')
    },
    onTouchCancel () {
      this.swipeStart = null
    },
    // a swipe first closes the open sidebar it pushes back, otherwise opens the one it pulls in
    swipe (direction) {
      const left = this.$slots['sidebar-left'] ? this.sidebarLeftInternal : null
      const right = this.$slots['sidebar-right'] ? this.sidebarRightInternal : null
      const [closing, opening] = direction === 'right' ? [right, left] : [left, right]
      if (closing && closing.expanded) {
        closing.expanded = false
      } else if (opening && !opening.expanded) {
        opening.expanded = true
      }
    },
    toggleSidebar (sidebar) {
      this[`${sidebar}Internal`].expanded = !this[`${sidebar}Internal`].expanded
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
.bc-layout .bc-layout-sidebar
{
  transition: width var(--sidebars-easing), visibility var(--sidebars-easing);
}

/* collapsed to 0: no border line, and hidden once the transition ends (visibility stays visible while it runs) */
.bc-layout .bc-layout-sidebar.bc-layout-sidebar-hidden
{
  border-width: 0;
  overflow: hidden;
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
  transition: opacity var(--sidebars-easing);
}

.bc-layout  .bc-layout-sidebar-slot
{
  height: calc(100dvh - 42px);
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
