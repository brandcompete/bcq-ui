<!-- a shortcut clicks the element (focuses it, for a field) -->
<bc-btn v-shortcut="'mod+s'">Save</bc-btn>
<bc-text-field v-shortcut="'/'" />

<!-- options -->
<div v-shortcut="{
  keys: String | Array,  // 'mod+k', or several: ['mod+k', '/']; mod is ⌘ on macOS, Ctrl elsewhere
  handler: Function,     // called with (event, element) instead of the click
  disabled: Boolean,
  inputs: Boolean,       // while typing in a field: default only shortcuts with mod/ctrl/meta/alt
  repeat: Boolean        // also on a held key's repeats, default false
}"></div>
