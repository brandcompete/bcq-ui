# Calendar (`bc-calendar`)

Docs: https://bcq-ui.brandcompete.com/ui/calendar/

The `calendar` component is an inline month view for picking a date, or with `range` a date range, bound with `v-model:value` as timezone-safe ISO strings (`'2026-12-02'`). Month and weekday names come from `Intl.DateTimeFormat` in the given `locale`, without a date library. Limit the choice with `min`, `max` and `disabled-dates`, show several `months` side by side, follow the shown month with `v-model:month` (e.g. to load its data) and mark days with the `day` slot. For a date input, use the [date picker](https://bcq-ui.brandcompete.com/forms/date-picker/). Arrow keys, Home/End and PageUp/PageDown move the focus, Enter selects.

## `<bc-calendar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String\|Array |  | undefined | The selected date as an ISO string (`'2026-12-02'`); with `range` an array of two ISO strings (`['2026-12-02', '2026-12-09']`), with `multiple` an array of any number of them, always in ascending order; with `type` `'month'` a month (`'2026-12'`), with `'year'` a year (`'2026'`) |
| `v-model:month` | String |  | undefined | The (first) month shown, as `'YYYY-MM'`. Without it the calendar starts on the month of the selected date, or on the current month (see `months-before`) |
| `allow-disabled-in-range` | Boolean |  | false | With `range`: lets a range span disabled dates. By default a range can't cross one: once the start is picked, the days beyond the nearest disabled date are disabled |
| `block` | Boolean |  | false | Takes the full width of its container |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), used for the selected dates, the range and the navigation buttons |
| `day-class` | Function |  | undefined | A function receiving a day's ISO string and returning classes for its button (a string, an array or an object), e.g. to mark holidays or weekends: `date => ({ 'my-holiday': holidays.includes(date) })`. Days only, not the month/year picker |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `disabled-dates` | Array\|Function |  | undefined | Dates that can't be selected: an array of ISO strings, or a function receiving an ISO string and returning `true` for a disabled date |
| `first-day-of-week` | Number |  | 1 | The first column of the week, `0` (Sunday) to `6` (Saturday) |
| `font-weight` | String |  | 'medium' | Font weight of the month title. One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icons` | Object |  | { prev: 'chevron-left', next: 'chevron-right' } | Icons of the previous and next month buttons |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `labels` | Object |  | { prev: 'Previous month', next: 'Next month', prevYear: 'Previous year', nextYear: 'Next year', prevYears: 'Previous years', nextYears: 'Next years', week: '#' } | Accessible labels of the previous and next buttons (by month, and in the month/year picker by year and by 12 years) and the header of the week numbers column. Keys left out keep their default |
| `locale` | String |  | undefined | BCP 47 locale of the month and weekday names, e.g. `'de-DE'`, formatted with `Intl.DateTimeFormat`. Defaults to the browser's locale |
| `max` | String |  | undefined | The latest selectable date, as an ISO string |
| `max-range` | Number |  | undefined | With `range`: the longest range in days, both ends included (once the start is picked, the days beyond it are disabled), e.g. `90` |
| `min` | String |  | undefined | The earliest selectable date, as an ISO string |
| `min-range` | Number |  | undefined | With `range`: the shortest range in days, both ends included, e.g. `3` for a stay of at least two nights. Picking the start again then cancels the pick |
| `months` | Number |  | 1 | Number of months shown side by side (wrapping when there's no room), e.g. `2` to pick a range across a month boundary without navigating. One previous/next pair moves them all; between two months the outside days are hidden |
| `months-before` | Number |  | 0 | With `months`: how many of the shown months come before the month the calendar starts on (the selected date's or the current one), e.g. `months: 3` with `months-before: 2` shows the last two months and the current one, for picking past ranges. Ignored when `v-model:month` is set |
| `month-year-picker` | Boolean |  | true | The month title is a button that switches to a month grid, whose year title switches to a year grid, for jumping to distant dates (e.g. a birthday). Arrow keys, PageUp/PageDown and Enter work there too; Escape goes back |
| `multiple` | Boolean |  | false | Selects any number of single dates: a click (or Enter/Space) toggles a date. `value` is then an array of sorted ISO strings. Ignored with `range`; only for `type` `'date'` |
| `range` | Boolean |  | false | Selects a date range: the first click sets the start, the second the end (Escape cancels). `value` is then an array of two dates. Only for `type` `'date'` |
| `readonly` | Boolean |  | false | Shows the value without letting it change: paging, the month/year picker and the keyboard focus keep working, but nothing can be selected (the grid is `aria-readonly`) |
| `roundness` | String |  | 'full' | Shape of the day cells and navigation buttons. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-outside-days` | Boolean |  | true | Shows the days of the previous and next months that fill the first and last weeks; clicking one also moves to its month |
| `show-week-numbers` | Boolean |  | false | Adds a column with the ISO 8601 week numbers |
| `size` | String |  | 'sm' | Component font size, which also scales the day cells. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `type` | String |  | 'date' | What is picked: `'date'` (days), `'month'` (only the month panel, whose title opens the years; `value` is `'YYYY-MM'`) or `'year'` (only the year panel, `value` is `'YYYY'`). There `min`/`max` disable the months/years entirely outside them; `disabled-dates`, `range` and `multiple` don't apply |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, used for the selected dates |
| `weekday-format` | String |  | 'short' | Length of the weekday names, one of `'narrow'`, `'short'` or `'long'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String\|Array | Emitted on updating the `v-model:value`: on selecting a date (a month or year with `type`), with `range` on selecting the end of a range, with `multiple` on toggling a date, and on `clear()` |
| `update:month` | String | Emitted on updating the `v-model:month`, when navigating to another month (e.g. to load its data) |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `day` | The content of a day cell (default: the day of month). Slot props: `date` (ISO string), `day`, `label`, `outside`, `today`, `disabled`, `selected`, `rangeStart`, `rangeEnd`, `inRange`, `band` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `cancelRange()` | - | With `range`: drops a half-picked range (the start is picked, the end isn't yet), as Escape does. A complete range stays; `v-model:value` doesn't change |
| `clear()` | - | Empties the value (emits `null`, or `[]` with `range` or `multiple`) and drops a half-picked range |
| `focus()` | - | Focuses the current day: the selected date, today or the last focused day |
| `goTo(date)` | - | Shows the month of an ISO date (`'2026-12-24'`) or month (`'2026-12'`) as the first one (emitting `update:month`) and moves the keyboard focus date there, without focusing the calendar; with `type` `'month'`/`'year'` the year or years holding it |
| `goToToday()` | - | `goTo()` today |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-6', 'mb-6']">
      <bc-container>
        <bc-calendar v-model:value="date" :min="today" show-week-numbers />
        <p :class="['mt-2', 'opacity-70']">Delivery date: {{ date || '-' }}</p>
      </bc-container>
      <bc-container>
        <!-- the day slot marks dates that have events -->
        <bc-calendar v-model:value="meeting" color="success" variant="soft" roundness="md" locale="de-DE">
          <template v-slot:day="{ date, day }">
            <span :class="['relative']">
              {{ day }}
              <span v-if="events.includes(date)" :class="['example-event-dot', 'absolute', 'border-round-full', 'bg-success-solid']" />
            </span>
          </template>
        </bc-calendar>
        <p :class="['mt-2', 'opacity-70']">Meeting: {{ meeting || '-' }}</p>
      </bc-container>
    </bc-container>
    <bc-calendar v-model:value="vacation" range :months="2" :max-range="14" :disabled-dates="isWeekend" color="info" />
    <p :class="['mt-2', 'opacity-70']">Vacation: {{ vacation.length ? vacation.join(' to ') : '-' }} (weekends disabled, at most 14 days)</p>
  </bc-container>
</template>
<script>
const isoDate = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')
}

export default {
  name: 'PageExample',
  data () {
    return {
      today: isoDate(),
      date: isoDate(3),
      meeting: null,
      vacation: [],
      events: [isoDate(1), isoDate(4), isoDate(9)]
    }
  },
  methods: {
    isWeekend (date) {
      const [year, month, day] = date.split('-').map(part => parseInt(part, 10))
      const weekday = new Date(year, month - 1, day).getDay()
      return weekday === 0 || weekday === 6
    }
  }
}
</script>
<style>
.example-event-dot
{
  left: 50%;
  bottom: -0.35em;
  width: 0.3em;
  height: 0.3em;
  transform: translateX(-50%);
}
</style>
```
