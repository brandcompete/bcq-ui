The <code>relative-time</code> <a href="/ui" v-link>component</a> shows a time relative to now: "3 minutes ago",
"yesterday", "in 2 weeks", in any language the browser knows (<code>Intl.RelativeTimeFormat</code>, no date library).
It moves on by itself as time passes, with one timer for the whole page, and shows the exact date on hover. It renders
a <code>&lt;time&gt;</code> element with a machine-readable date. The same text is available in code as
<a href="/api/date-and-time-helpers" v-link><code>formatRelativeTime()</code></a>, e.g. for table cells.
