# Click Outside (`v-click-outside`)

Docs: https://bcq-ui.brandcompete.com/directives/click-outside/

The `v-click-outside` [directive](https://bcq-ui.brandcompete.com/directives/) calls a function when the user presses anywhere outside the element, the usual way to close your own menus, inline editors and panels. It listens to `pointerdown`, so a text selection that starts inside and ends outside doesn't count, and the press that rendered the element is ignored. `include` lists elements that aren't outside, such as the toggle button, `disabled` pauses it, and with `focus` the function also runs when the keyboard focus moves out of the element.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <div :class="['menu-wrap']">
      <bc-btn id="menu-toggle" icon-right="chevron-down" :aria-expanded="open ? 'true' : 'false'" @click="open = !open">Account</bc-btn>
      <!-- the toggle is included: its press isn't outside, so its click can close the menu itself -->
      <bc-card
        v-if="open"
        v-click-outside="{ handler: close, include: ['#menu-toggle'], focus: true }"
        elevation="lg"
        :border-width="1"
        :class="['menu', 'p-1']">
        <bc-btn v-for="item in items" :key="item" block variant="ghost" elevation="none" @click="close">{{ item }}</bc-btn>
      </bc-card>
    </div>
    <p :class="['mt-4', 'opacity-70']">Open the menu, then click anywhere else or Tab out of it.</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      open: false,
      items: ['Profile', 'Settings', 'Sign out']
    }
  },
  methods: {
    close () {
      this.open = false
    }
  }
}
</script>
<style>
.menu-wrap
{
  position: relative;
  display: inline-block;
}

.menu-wrap .menu
{
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 12rem;
  z-index: 10;
}
</style>
```
