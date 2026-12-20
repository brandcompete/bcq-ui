The <code>shortcut-input</code> <a href="/forms" v-link>form component</a> records a key combination for keyboard
settings: click the field (or press Enter on it) and press the keys, which are shown as
<a href="/ui/kbd" v-link>keys</a> while they are held. The value uses the
<a href="/ui/command-palette" v-link>command palette</a>'s notation, such as <code>mod+shift+k</code>, where
<code>mod</code> is ⌘ on macOS and Ctrl elsewhere. Escape cancels, Backspace clears, screen readers hear the shortcut
in words, and validation rules can refuse shortcuts that are taken. Shortcuts the browser keeps for itself can't be
recorded.
