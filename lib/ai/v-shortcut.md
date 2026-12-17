# Shortcut (`v-shortcut`)

Docs: https://bcq-ui.brandcompete.com/directives/shortcut/

The `v-shortcut` [directive](https://bcq-ui.brandcompete.com/directives/) gives an element a keyboard shortcut: `v-shortcut="'mod+s'"` clicks a button, or focuses a field, and `mod` is ⌘ on macOS and Ctrl elsewhere. A `handler` can run instead. Shortcuts of disabled, hidden or inert elements don't fire, the newest element wins when two share keys, and while the user types in a field only shortcuts with a modifier work. The element gets `aria-keyshortcuts`, so screen readers announce the shortcut.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'align-items-center']">
      <!-- a field gets the focus; '/' only works while not typing, mod+k always -->
      <bc-text-field v-shortcut="['mod+k', '/']" placeholder="Search (mod+K or /)" icon-left="magnify" />
      <!-- a button is clicked; mod is ⌘ on macOS, Ctrl elsewhere -->
      <bc-btn v-shortcut="'mod+s'" icon-left="content-save" @click="message = 'Saved'">Save</bc-btn>
      <!-- a function instead of the click -->
      <span v-shortcut="{ keys: 'shift+?', handler: () => message = 'Help: mod+K search, mod+S save'}" />
    </bc-container>
    <p :class="['mt-3']" role="status">{{ message }}</p>
    <p :class="['opacity-70']">Try mod+S, mod+K, / and ?</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: ''
    }
  }
}
</script>
```
