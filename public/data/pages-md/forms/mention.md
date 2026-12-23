The <code>mention</code> <a href="/forms" v-link>component</a> adds @mentions to a
<a href="/forms/text-field" v-link>text field</a>, single-line or <code>multiline</code>: typing the trigger opens a menu
of names right at the caret, filtered as the user goes on typing. Arrow keys move through it, Enter or Tab inserts
the name, Escape closes it. Names come from a list (one per trigger, e.g. <code>@</code> for people and
<code>#</code> for topics) or from a server through <code>load-items</code>. The field keeps its own props and
<code>v-model</code>, and the mention stays plain text, as <code>@anna</code>.
