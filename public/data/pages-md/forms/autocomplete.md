The <code>autocomplete</code> <a href="/forms" v-link>component</a> is a text field that suggests values while the
user types. Suggestions come from a fixed list (<code>items</code>, filtered and highlighted, accents and case
ignored) or are loaded from a server: <code>load-items</code> takes a function returning a Promise and handles the
debounce, the loading state and out-of-order answers, while the <code>search</code> event lets the app load them
itself. Any text can be kept, or only a suggestion with <code>free-text</code> turned off. It follows the WAI-ARIA
combobox pattern: arrow keys, Enter and Escape, with the number of suggestions announced to screen readers.
