The <code>date-picker</code> component is a <a href="/forms/text-field" v-link>text field</a> that opens a
<a href="/ui/calendar" v-link>calendar</a> in a <a href="/ui/popover" v-link>popover</a>, for a single date or with
<code>range</code> a date range, bound with <code>v-model:value</code> as ISO strings. Dates can be picked or typed: the
<code>format</code> defaults to the <code>locale</code>'s (e.g. <code>dd.mm.yyyy</code>) and the value follows as soon as the
text is a valid date. It supports every calendar option (<code>min</code>, <code>max</code>, <code>disabled-dates</code>,
several <code>months</code>), a <code>footer</code> slot for presets, and ArrowDown, Enter and Escape on the keyboard. For times, use the <a href="/forms/time-picker" v-link>time picker</a>.
