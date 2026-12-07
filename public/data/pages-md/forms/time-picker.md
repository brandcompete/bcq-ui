The <code>time-picker</code> component is a <a href="/forms/text-field" v-link>text field</a> that opens a clock face, or scrollable
columns for hours, minutes and optionally seconds with <code>view="columns"</code>, in a <a href="/ui/popover" v-link>popover</a>, bound with <code>v-model:value</code> as a
24-hour string (<code>'14:30'</code>). Times can be picked or typed (<code>9:30</code>, <code>0930</code>, <code>9.30 pm</code>); the
12- or 24-hour display and the AM/PM words follow the <code>locale</code>. Limit the choice with <code>min</code>, <code>max</code> and
<code>minute-step</code>, and add buttons such as Now with the <code>footer</code> slot. For dates, use the
<a href="/forms/date-picker" v-link>date picker</a>.
