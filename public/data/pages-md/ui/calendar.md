The <code>calendar</code> component is an inline month view for picking a date, or with <code>range</code> a date range, bound
with <code>v-model:value</code> as timezone-safe ISO strings (<code>'2026-12-02'</code>). Month and weekday names come from
<code>Intl.DateTimeFormat</code> in the given <code>locale</code>, without a date library. Limit the choice with <code>min</code>,
<code>max</code> and <code>disabled-dates</code>, show several <code>months</code> side by side, follow the shown month with <code>v-model:month</code> (e.g. to load its data) and
mark days with the <code>day</code> slot. For a date input, use the <a href="/forms/date-picker" v-link>date picker</a>. Arrow keys, Home/End and PageUp/PageDown move the focus, Enter selects.
