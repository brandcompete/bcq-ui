The <code>inline-edit</code> <a href="/forms" v-link>component</a> shows a value as text and turns it into a field when
clicked: Enter or leaving the field saves, Escape cancels. It suits detail pages and lists, where a whole form would be
too much for changing one thing. The built-in field is for text and numbers, and the <code>editor</code> slot takes any
other, such as a <a href="/forms/dropdown" v-link>dropdown</a>. Values can be checked with rules and saved on a server
first: the field stays open when that fails.
