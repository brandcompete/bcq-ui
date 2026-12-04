The <code>popover</code> component is a floating panel anchored to another element, for real content: text, forms, lists or pickers.
It sits between the <a href="/ui/tooltip" v-link>tooltip</a> and the <a href="/ui/dialog-box" v-link>dialog box</a>: the page stays
usable around it. It opens on click, hover or focus of its <code>activator</code> slot (or only via <code>v-model:visible</code>),
flips to the other side when there's no room, follows its anchor on scroll, and closes on a click outside or with Escape.
