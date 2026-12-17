<!-- a function: called with the pointerdown (or focusin) event -->
<div v-click-outside="Function"></div>

<!-- options -->
<div v-click-outside="{
  handler: Function,
  include: Array,     // selectors or elements that don't count as outside, e.g. the toggle button: ['#menu-toggle']
  disabled: Boolean,  // e.g. !menuOpen: nothing to close
  focus: Boolean      // also when the keyboard focus moves outside (Tab), default false
}"></div>
