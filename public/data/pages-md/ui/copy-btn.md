The <code>copy-btn</code> <a href="/ui" v-link>component</a> is a <a href="/ui/btn" v-link>button</a> that copies a
text to the clipboard: a fixed string, the result of a function, or the value or text of another element on the page.
After a click it briefly shows a check mark (or that copying failed) and announces the result to screen readers. It
shows only its icon by default, named and with a tooltip, or a label next to it. On plain http pages, where browsers
offer no clipboard API, it falls back to the older copy command.
