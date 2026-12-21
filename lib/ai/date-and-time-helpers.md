# Date and Time Helpers (`date and time helpers`)

Docs: https://bcq-ui.brandcompete.com/api/date-and-time-helpers/

The functions the [date](https://bcq-ui.brandcompete.com/forms/date-picker/), [time](https://bcq-ui.brandcompete.com/forms/time-picker/) and [date-time pickers](https://bcq-ui.brandcompete.com/forms/date-time-picker/) use to read and show their values, exported for your own code, so a date in a table or a summary looks exactly like the one in the field. Dates are ISO strings (`'2026-12-18'`), times 24-hour strings (`'09:30'`), both local and without a timezone, and the formats come from the browser's `Intl` API, not a date library. Invalid input gives `null` instead of an error.

## `date and time helpers`

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `localeFormat(locale)` | String | The locale's numeric date pattern, e.g. `'dd.MM.yyyy'` for `de-DE`, `'MM/dd/yyyy'` for `en-US`; without a locale, the browser's. The pickers' default `format` |
| `formatDate(iso, format, locale)` | String \| null | `'2026-12-18'` → `'18.12.2026'` with `'dd.MM.yyyy'`, `'18 Dec 2026'` with `'d MMM yyyy'` (tokens `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`); without a format, the locale's numeric one; the optional `locale` also names the months (else the browser's language) |
| `parseDate(text, format, locale)` | String \| null | Typed text in the format → an ISO date, or `null` when it isn't a real date; as lenient as the [date picker](https://bcq-ui.brandcompete.com/forms/date-picker/)'s field (single digits, two-digit years, spaces around separators, long or short month names in any case) |
| `toDate(iso)` | Date \| null | An ISO date → a `Date` at local midnight (`new Date('2026-12-18')` is UTC midnight, the day before in the Americas) |
| `toIso(date)` | String \| null | A `Date` → its local date as an ISO string |
| `addDays(iso, days)` | String \| null | The date `days` later (earlier when negative) |
| `addMonths(iso, months)` | String \| null | The date `months` later, keeping the day where it can: `'2026-01-31'` + 1 = `'2026-02-28'` |
| `daysBetween(a, b)` | Number \| null | Whole days from `a` to `b`, negative when `b` is earlier |
| `isoWeek(date)` | Number \| null | The ISO 8601 week number of an ISO date or a `Date` |
| `formatRelativeTime(value, options)` | String \| null | "3 minutes ago", "yesterday", "in 2 weeks" (`Intl.RelativeTimeFormat`), as [<bc-relative-time>](https://bcq-ui.brandcompete.com/ui/relative-time/) shows it. `value`: a `Date`, a timestamp or a date string (an ISO date counts in days at least). `options`: `{ locale, now, numeric, formatStyle, minUnit, maxUnit, justNow }`, as the component's props |
| `formatTime(time, options)` | String \| null | `'21:30'` → `'21:30'`, or `'9:30 PM'` where the locale has a 12-hour clock (its own AM/PM words and order). `options`: `{ locale, hour12, seconds }` |
| `parseTime(text, options)` | String \| null | Typed text (`'9'`, `'930'`, `'9:30'`, `'9.30 pm'`, the locale's AM/PM words) → `'21:30'`, or `null`; as the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/)'s field. `options`: `{ locale, seconds }` (`seconds` keeps them: `'21:30:15'`) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="text" :label="`Due date (${format})`" />
    <p v-if="due" :class="['mt-3']">
      Due {{ formatDate(due) }} (week {{ isoWeek(due) }}),
      {{ days >= 0 ? `in ${days} days` : `${-days} days ago` }}, at {{ formatTime('17:00') }}
    </p>
    <p v-else :class="['mt-3', 'opacity-70']">Not a date in {{ format }}</p>
  </bc-container>
</template>
<script>
import { daysBetween, formatDate, formatTime, isoWeek, localeFormat, parseDate, toIso } from '@martin.ivanov.brandcompete/bcq-ui'

const today = toIso(new Date())

export default {
  name: 'PageExample',
  data () {
    return {
      // the browser locale's format, as the date picker uses it
      format: localeFormat(),
      text: formatDate('2026-12-24')
    }
  },
  computed: {
    due () {
      return parseDate(this.text, this.format)
    },
    days () {
      return daysBetween(today, this.due)
    }
  },
  methods: {
    formatDate,
    formatTime,
    isoWeek
  }
}
</script>
```
