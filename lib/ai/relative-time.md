# Relative Time (`bc-relative-time`)

Docs: https://bcq-ui.brandcompete.com/ui/relative-time/

The `relative-time` [component](https://bcq-ui.brandcompete.com/ui/) shows a time relative to now: "3 minutes ago", "yesterday", "in 2 weeks", in any language the browser knows (`Intl.RelativeTimeFormat`, no date library). It moves on by itself as time passes, with one timer for the whole page, and shows the exact date on hover. It renders a `<time>` element with a machine-readable date. The same text is available in code as [formatRelativeTime()](https://bcq-ui.brandcompete.com/api/date-and-time-helpers/), e.g. for table cells.

## `<bc-relative-time>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `absolute-after-days` | Number |  | undefined | From this many days away on (past or future), shows the date itself, formatted with `date-format`, instead of the relative text |
| `date-format` | Object |  | { dateStyle: 'medium', timeStyle: 'short' } | `Intl.DateTimeFormat` options of the tooltip and the absolute text; for a value without a time only the date options are used |
| `format-style` | String |  | 'long' | `long` ("3 minutes ago"), `short` ("3 min. ago") or `narrow` ("3m ago"); how short depends on the language |
| `just-now` | Number |  | 45 | Seconds around the current time shown as "now"; `0` counts seconds |
| `locale` | String |  | undefined | The language, e.g. `'de-DE'`; without it the app's [global](https://bcq-ui.brandcompete.com/api/global-defaults/) `locale`, else the browser's |
| `max-unit` | String |  | 'year' | The largest unit used (`second`, `minute`, `hour`, `day`, `week`, `month`, `year`), e.g. `'day'` for "400 days ago" |
| `min-unit` | String |  | 'second' | The smallest unit used, e.g. `'day'` for "today" and "yesterday" instead of hours; a value without a time (`'2026-12-20'`) counts in days at least |
| `now` | String\|Number\|Date |  | undefined | The time to count from; without it, the current time, kept up to date |
| `numeric` | String |  | 'auto' | `auto` uses words where the language has them ("yesterday", "next week"), `always` numbers ("1 day ago", "in 1 week") |
| `refresh` | Boolean |  | true | Moves the text on as time passes: every second while counting seconds, every 10 seconds for minutes, every minute for hours, else every 10 minutes (one timer for all relative times on the page) |
| `tooltip` | Boolean |  | true | Shows the exact date and time in the tooltip (`title`) |
| `value` | String\|Number\|Date | yes | undefined | The time: a `Date`, a timestamp in milliseconds, an ISO string with time (`'2026-12-20T09:30:00Z'`) or an ISO date (`'2026-12-20'`, a local date) |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content instead of the text, scoped with `{ text, date, absolute }` (the relative text, the value as a `Date`, the formatted date) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2']">Opened <bc-relative-time :value="openedAt" /></p>
    <p :class="['mb-2']">Last deploy <bc-relative-time :value="deployedAt" /></p>
    <p :class="['mb-2']">Release <bc-relative-time value="2027-01-15" /></p>
    <p :class="['mb-2']">German, short: <bc-relative-time :value="deployedAt" locale="de-DE" format-style="short" /></p>
    <p :class="['mb-2']">Days only: <bc-relative-time :value="deployedAt" min-unit="day" /></p>
    <p>From code: {{ fromCode }}</p>
  </bc-container>
</template>
<script>
import { formatRelativeTime } from '@martin.ivanov.brandcompete/bcq-ui'

export default {
  name: 'PageExample',
  data () {
    return {
      openedAt: Date.now(),
      deployedAt: Date.now() - 3 * 60 * 60 * 1000
    }
  },
  computed: {
    fromCode () {
      return formatRelativeTime(this.deployedAt, { numeric: 'always' })
    }
  }
}
</script>
```
