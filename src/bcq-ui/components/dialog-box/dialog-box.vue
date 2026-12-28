<template>
  <transition name="dialog-pop" :data-dialog-box-id="id" @before-leave="onOverlayLeave">
    <bc-container v-scroll-lock @click="persistent ? null : dismiss()" v-if="visible" :style="style" display="initial" :class="componentCssClasses">
      <bc-card
        ref="card"
        role="dialog"
        tabindex="-1"
        :aria-modal="isModal ? 'true' : null"
        :aria-labelledby="titleBar && title ? `${id}-title` : null"
        :aria-label="titleBar && title ? null : title"
        @keydown="onKeyDown"
        @click.stop="onDialogBodyClick" :style="cardStyle" :class="cardCssClasses" :elevation="fullScreen ? 'none' : elevation" :roundness="fullScreen ? 'none' : roundness" :border-width="0">
        <template v-if="titleBar">
          <bc-card-title :id="`${id}-title-bar`" :font-size="titleFontSize" :font-weight="titleFontWeight" :class="titleBarCssClasses">
            <bc-table-layout y-align="middle">
              <bc-table-layout-row>
                <bc-table-layout-cell x-align="center" :class="[`${baseCss}-title-bar-icon-cell`]" v-if="icon">
                  <bc-icon :name="icon" :provider="iconProvider" @dblclick="dismiss" :class="['cursor-pointer']" />
                </bc-table-layout-cell>
                <bc-table-layout-cell :class="['px-1', 'w-full']">
                  <bc-container :id="`${id}-title`" :class="['truncate']">{{ title }}</bc-container>
                </bc-table-layout-cell>
                <bc-table-layout-cell x-align="center" :class="[`${baseCss}-title-bar-icon-cell`]" v-if="dismissButton">
                  <button type="button" :title="currentLabels.dismiss" :aria-label="currentLabels.dismiss" :class="[`${baseCss}-dismiss`, 'cursor-pointer']" @click="dismiss">
                    <bc-icon name="close" :provider="iconProvider" />
                  </button>
                </bc-table-layout-cell>
              </bc-table-layout-row>
            </bc-table-layout>
          </bc-card-title>
          <bc-divider v-if="titleDivider" />
        </template>
        <bc-card-text :height="contentHeight" :padding="contentPadding" :overflow="fullScreen ? 'auto' : (contentOverflow || 'auto')">
          <slot />
        </bc-card-text>
      </bc-card>
      <bc-reactive-style v-if="fullScreen">
      .{{ baseCss }}[data-dialog-box-id="{{ id }}"] > .bc-card > .bc-card-text
      {
        height: calc(100dvh - {{ titleBarHeight }}px)
      }
      </bc-reactive-style>
    </bc-container>
  </transition>
</template>
<script>
import BcCard from '../card/card.vue'
import BcCardText from '../card-text/card-text.vue'
import BcCardTitle from '../card-title/card-title.vue'
import BcContainer from '../container/container.vue'
import BcDivider from '../divider/divider.vue'
import BcIcon from '../icon/icon.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import ScrollLock, { releaseScrollLock } from '../../directives/scroll-lock.js'
// @todo modal-inert should dispatch dismiss if not set to persistent

import methods from '../../mixins/methods'

const DEFAULT_LABELS = {
  dismiss: 'Close'
}
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

export default {
  name: 'BcDialogBox',
  components: {
    BcCard,
    BcCardText,
    BcCardTitle,
    BcContainer,
    BcDivider,
    BcIcon,
    BcReactiveStyle,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  directives: {
    scrollLock: ScrollLock
  },
  data () {
    return {
      id: `bc-dialog-box-${this.uuid()}`,
      titleBarHeight: null,
      // the element focused before the dialog opened, focused again when it closes
      returnFocus: null,
      baseCss: this.componentBaseCss('dialog-box')
    }
  },
  mixins: [
    methods
  ],
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // a full-screen dialog covers the page, so it is modal too
    isModal () {
      return this.modal || this.fullScreen
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        this.baseCss,
        'fixed',
        'top-0',
        'right-0',
        'bottom-0',
        'left-0',
        this.titleBar ? `${baseCss}-title-bar` : null,
        this.modal && !this.fullScreen ? null : ['pointer-events-none', `${this.baseCss}-modal-inert`],
        this.modalInert ? `${baseCss}-modal-inert` : null,
        this.backdropBlur ? 'bc-dialog-box-backdrop-blur' : null,
        this.fullScreen ? `${baseCss}-full-screen` : null
      ]
    },
    titleBarCssClasses () {
      return [
        'select-none',
        `bg-${this.titleColor}-solid`
      ]
    },
    cardCssClasses () {
      const fullScreen = this.fullScreen
      return [
        'fixed',
        fullScreen ? 'top-0' : 'top-50',
        fullScreen ? 'left-0' : 'left-50',
        fullScreen ? null : '-translate-50',
        fullScreen ? 'h-device' : null,
        'transition-all',
        'transition-duration-100',
        'pointer-events-all'
      ]
    },
    style () {
      return {
        zIndex: this.zIndex
      }
    },
    cardStyle () {
      return {
        // never wider than the screen (minus a margin): a 480px minimum would overflow phones
        minWidth: this.minWidth ? `min(${this.minWidth}, calc(100vw - 32px))` : null,
        maxWidth: this.maxWidth
      }
    }
  },
  emits: [
    'update:visible'
  ],
  props: {
    backdropBlur: {
      type: Boolean,
      default: true
    },
    contentHeight: {
      type: String
    },
    contentOverflow: {
      type: String
    },
    contentPadding: {
      type: Array,
      default () {
        return ['p-1']
      }
    },
    dismissButton: {
      type: Boolean,
      default: true
    },
    dismissOnRouteChange: {
      type: Boolean,
      default: true
    },
    elevation: {
      type: String,
      default: '3xl'
    },
    fullScreen: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    maxWidth: {
      type: String,
      default: '60%'
    },
    minWidth: {
      type: String,
      default: '480px'
    },
    modal: {
      type: Boolean,
      default: true
    },
    modalInert: {
      type: Boolean,
      default: false
    },
    persistent: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'xl'
    },
    title: {
      type: [
        Number,
        String
      ]
    },
    titleBar: {
      type: Boolean,
      default: true
    },
    titleColor: {
      type: String,
      default: 'primary'
    },
    titleDivider: {
      type: Boolean,
      default: true
    },
    titleFontSize: {
      type: String
    },
    titleFontWeight: {
      type: String
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1000
    }
  },
  watch: {
    visible (value) {
      if (value) {
        this.onOpened()
      } else {
        this.onClosed()
      }
      if (this.visible && this.fullScreen) {
        this.awaitForElement(`#${this.id}-title-bar`).then(element => {
          this.titleBarHeight = element.offsetHeight
        })
      }
    },
    '$route.path' () {
      this.dismiss()
    }
  },
  mounted () {
    if (this.visible) {
      this.onOpened()
    }
  },
  beforeUnmount () {
    if (this.visible) {
      this.onClosed()
    }
  },
  methods: {
    // the page is free as soon as the overlay starts closing, not when its leave transition ends
    onOverlayLeave (element) {
      releaseScrollLock(element)
    },
    // a modal dialog takes the focus (the dialog itself, so screen readers start with its title)
    onOpened () {
      this.returnFocus = document.activeElement
      if (!this.isModal) {
        return
      }
      this.$nextTick(() => {
        const card = this.getCardElement()
        if (card && !card.contains(document.activeElement)) {
          card.focus({ preventScroll: true })
        }
      })
    },
    // the focus goes back where it was, if the dialog had it
    onClosed () {
      const element = this.returnFocus
      this.returnFocus = null
      const card = this.getCardElement()
      const focusInside = card && card.contains(document.activeElement)
      if ((this.isModal || focusInside) && element && typeof element.focus === 'function' && document.contains(element)) {
        element.focus({ preventScroll: true })
      }
    },
    getCardElement () {
      const card = this.$refs.card
      return card ? card.$el : null
    },
    focusableElements () {
      const card = this.getCardElement()
      if (!card) {
        return []
      }
      return [...card.querySelectorAll(FOCUSABLE)].filter(element => element.offsetParent !== null || element === document.activeElement)
    },
    onKeyDown ($event) {
      // Escape closes it when the user can close it anyway (not persistent, or a dismiss button);
      // defaultPrevented: the content used the key itself (e.g. a dropdown closing)
      if ($event.key === 'Escape' && !$event.defaultPrevented) {
        if (!this.persistent || (this.titleBar && this.dismissButton)) {
          $event.preventDefault()
          this.dismiss()
        }
        return
      }
      // a modal dialog keeps the focus inside
      if ($event.key === 'Tab' && this.isModal) {
        const elements = this.focusableElements()
        if (!elements.length) {
          $event.preventDefault()
          return
        }
        const first = elements[0]
        const last = elements[elements.length - 1]
        const card = this.getCardElement()
        if ($event.shiftKey && (document.activeElement === first || document.activeElement === card)) {
          $event.preventDefault()
          last.focus()
        } else if (!$event.shiftKey && document.activeElement === last) {
          $event.preventDefault()
          first.focus()
        }
      }
    },
    dismiss () {
      this.$emit('update:visible', false)
    },
    onDialogBodyClick ($event) {
      this.getEmitter().emit('bc-dropdown-hide', $event)
    }
  }
}
</script>
<style>
/* the dismiss button: only the icon shows */
.bc-dialog-box .bc-dialog-box-dismiss
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-dialog-box .bc-dialog-box-dismiss:focus-visible
{
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.bc-dialog-box .bc-card[role="dialog"]:focus
{
  outline: none;
}

.bc-dialog-box
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-dialog-box
{
  background: var(--semi-transparent-dark);
}

.bc-dialog-box.bc-dialog-box-backdrop-blur
{
  backdrop-filter: var(--backdrop-blur);
}

.bc-dialog-box:active:not(.bc-dialog-box-full-screen) > .bc-card
{
  opacity: 1;
  transform: translate(-50%, -50%) scale(1.05);
}

.bc-dialog-box:active:not(.bc-dialog-box-full-screen) > .bc-card:active
{
  transform: translate(-50%, -50%) scale(1);
}

/* never taller than the screen: the title bar stays in view and the content scrolls below it */
.bc-dialog-box:not(.bc-dialog-box-full-screen) > .bc-card
{
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
}

.bc-dialog-box:not(.bc-dialog-box-full-screen) > .bc-card > .bc-card-text
{
  flex: 1 1 auto;
  min-height: 0;
}

.bc-dialog-box.bc-dialog-box-full-screen > .bc-card
{
  min-width: unset !important;
  max-width: unset !important;
}

.bc-dialog-box.bc-dialog-box-modal-inert
{
  background: none !important;
  backdrop-filter: blur(0) !important;
}

.bc-dialog-box .bc-dialog-box-title-bar-icon-cell
{
  min-width: var(--icon-cell-width);
}

/* closing: the overlay stays rendered while it fades out, but no longer catches clicks */
.bc-dialog-box.dialog-pop-leave-active,
.bc-dialog-box.dialog-pop-leave-active *
{
  pointer-events: none !important;
}

.dialog-pop-enter > .bc-card,
.dialog-pop-leave-to > .bc-card
{
  opacity: 0;
  transform: translate(-50%, -50%) scale(0);
}

.dialog-pop-enter-active > .bc-card,
.dialog-pop-leave-active > .bc-card
{
  transition: all .4s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

.dialog-pop-enter-from > .bc-card,
.dialog-pop-leave-to > .bc-card
{
  transform: translate(-50%, -50%) scale(0);
}

.dialog-pop-enter,
.dialog-pop-leave-to
{
  opacity: 0;
}

.dialog-pop-enter-active,
.dialog-pop-leave-active
{
  transition: opacity 1s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

.dialog-pop-enter-from,
.dialog-pop-leave-to
{
  opacity: 0;
}
</style>
