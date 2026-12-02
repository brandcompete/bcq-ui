The <code>switcher</code> is an on/off selection control component, similar to the <a href="/forms/checkbox" v-link>checkbox</a>,
allowing users to toggle a single option. This component must be used with the <code>v-model:checked</code> prop as it does not
maintain its own state: a click emits <code>update:checked</code> with the new value, and the switch moves only when the bound value changes.
Works great with our <a href="/forms/async-form" v-link>async-form</a> component.

It renders a hidden native checkbox inside a <code>&lt;label&gt;</code>, so clicking the label toggles it too and the <code>name</code>
prop works in regular forms. Unlike the checkbox it is a <code>block</code> element by default; set <code>block</code> to
<code>false</code> to place several switchers on one line. Its label is styled with <code>label-font-size</code>,
<code>label-font-weight</code>, <code>label-uppercase</code> and <code>label-truncate</code>.
