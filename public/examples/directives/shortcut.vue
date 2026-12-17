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
