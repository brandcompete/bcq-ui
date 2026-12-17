The <code>date-time-picker</code> component is a <a href="/forms/text-field" v-link>text field</a> that opens a
<a href="/ui/calendar" v-link>calendar</a> and the <a href="/forms/time-picker" v-link>time picker</a>'s clock (or columns)
side by side, for one local date and time bound with <code>v-model:value</code> as <code>'YYYY-MM-DDTHH:mm'</code>, the
format of <code>datetime-local</code> inputs. A picked day keeps the time, or gets <code>default-time</code>; typing
<code>17/12/2026 14:30</code> works too. <code>min</code> and <code>max</code> are full date-times, so on their own days only
the later or earlier times are offered. On phones the panel becomes a dialog with the time below the calendar.
