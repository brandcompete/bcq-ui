# Date Time Picker (`bc-date-time-picker`)

Docs: https://bcq-ui.brandcompete.com/forms/date-time-picker/

The `date-time-picker` component is a [text field](https://bcq-ui.brandcompete.com/forms/text-field/) that opens a [calendar](https://bcq-ui.brandcompete.com/ui/calendar/) and the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/)'s clock (or columns) side by side, for one local date and time bound with `v-model:value` as `'YYYY-MM-DDTHH:mm'`, the format of `datetime-local` inputs. A picked day keeps the time, or gets `default-time`; typing `17/12/2026 14:30` works too. `min` and `max` are full date-times, so on their own days only the later or earlier times are offered. On phones the panel becomes a dialog with the time below the calendar.

## `<bc-date-time-picker>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String\|Array |  | undefined | The date and time as a local ISO string, `'YYYY-MM-DDTHH:mm'` (`'2026-12-17T14:30'`), or with `seconds` `'YYYY-MM-DDTHH:mm:ss'`, the format of `<input type="datetime-local">`. No timezone. A date alone counts as midnight. Cleared, it is `null`. With `range` an array of two such strings, start and end, sorted (`[]` when empty) |
| `v-model:month` | String |  | undefined | The month shown in the calendar, as `'YYYY-MM'`. Without it the calendar opens on the month of the selected date, or on the current month |
| `v-model:visible` | Boolean |  | false | Whether the panel is open |
| `block` | Boolean |  | true | Takes the full width of its container, otherwise it is `width` wide |
| `calendar-props` | Object |  | {} | Further [calendar](https://bcq-ui.brandcompete.com/ui/calendar/) props, e.g. `{ roundness: 'md', labels: { ... } }` |
| `clearable` | Boolean |  | false | Shows a clear icon in the field |
| `close-on-select` | Boolean |  | true | Closes the panel after `select()` (e.g. a button in the `footer` slot). Picking a day or a time keeps it open |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the selected day and time |
| `default-time` | String |  | '00:00' | The time a day gets when it is picked or typed without one and there is no value yet, `'HH:mm'`, or `'now'` for the current time (rounded down to `minute-step`). A time picked before the day is used instead; it is kept within `min`/`max`, and a time disabled by `disabled-times` moves to the nearest one that can be picked |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `disabled-dates` | Array\|Function |  | undefined | Days that can't be picked or typed: an array of ISO dates (`'2026-12-24'`), or a function receiving an ISO date and returning `true` for a disabled day |
| `disabled-times` | Array\|Function |  | undefined | Times of every day that can't be picked or typed: an array of `'HH:mm'` times and `['HH:mm', 'HH:mm']` intervals (both ends included, e.g. `[['12:00', '12:59']]` for a lunch break), or a function getting a time in the value's format and returning `true` to disable it, as in the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/). A picked day whose time is disabled gets the nearest time that can be picked |
| `editable` | Boolean |  | true | Dates and times can be typed into the field. With `false` they can only be picked |
| `error` | Boolean |  | false | Shows the field in the error state |
| `first-day-of-week` | Number |  | 1 | The first column of the calendar's weeks, `0` (Sunday) to `6` (Saturday) |
| `format` | String |  | undefined | How the date part is shown and typed, with the tokens `yyyy`, `yy`, `MMMM` (month name), `MMM` (short month name), `MM`, `M`, `dd` and `d`, e.g. `'dd.MM.yyyy'` or `'d MMM yyyy'`; month names are in the `locale`'s language, and typing takes the long or short name, in any case. Defaults to the numeric date format of `locale`. The time follows the locale's clock (or `hour12`) |
| `hint` | String |  | undefined | The text field's hint |
| `hour12` | Boolean |  | null | `true` for a 12-hour clock with an AM/PM column, `false` for 24 hours. `null` follows the `locale` |
| `icon` | String |  | 'calendar-clock' | The field's icon, which also opens and closes the panel |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | The text field's label |
| `labels` | Object |  | {} | Accessible labels of the time columns, and the titles of the start and end times of a `range`, merged over the defaults: `{ hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', period: 'AM/PM', from: 'From', to: 'To' }` |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `locale` | String |  | undefined | BCP 47 locale of the date format, the calendar's month and weekday names and the clock (12 or 24 hours, AM/PM words). Defaults to the browser's locale |
| `max` | String |  | undefined | The latest date and time that can be picked or typed, `'YYYY-MM-DDTHH:mm'`. Later days are disabled; on its own day, so are the later times |
| `min` | String |  | undefined | The earliest date and time that can be picked or typed, `'YYYY-MM-DDTHH:mm'`. Earlier days are disabled; on its own day, so are the earlier times |
| `minute-step` | Number |  | 1 | The minutes offered, e.g. `15` for 00, 15, 30 and 45. Typed times must be on a step too |
| `month-year-picker` | Boolean |  | true | The month title is a button that switches to a month grid, whose year title switches to a year grid |
| `name` | String |  | undefined | The input's `name` |
| `placeholder` | String |  | undefined | The field's placeholder. Defaults to the date format and `hh:mm` (with `seconds` and AM/PM as needed) |
| `placement` | String |  | 'bottom-start' | Where the panel opens, one of the [popover](https://bcq-ui.brandcompete.com/ui/popover/) placements. On screens narrower than 576px it is a centered dialog with the time below the calendar |
| `popover-props` | Object |  | {} | Further [popover](https://bcq-ui.brandcompete.com/ui/popover/) props, e.g. `{ elevation: 'md', dialogBelow: 0 }` |
| `range` | Boolean |  | false | Picks a start and an end: the calendar picks the two days, with a start and an end time beside it. `value` is then an array of two date-times. Picked days keep their times (or get `default-time`); on one day the end time can't be before the start time. The value changes once both days and times are set; typed ranges are split at `range-separator` or a spaced hyphen |
| `range-separator` | String |  | ' – ' | With `range`: between the two date-times in the field |
| `readonly` | Boolean |  | false | Shows the value without letting it change |
| `roundness` | String |  | 'sm' | Text field roundness. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the `'YYYY-MM-DDTHH:mm'` string, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`), objects (`{ required: true, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `second-step` | Number |  | 1 | With `seconds`: the seconds offered, e.g. `5` |
| `seconds` | Boolean |  | false | Adds a seconds column; the value is then `'YYYY-MM-DDTHH:mm:ss'` |
| `separator` | String |  | ' ' | Between the date and the time in the field. Typing also accepts a comma |
| `show-outside-days` | Boolean |  | true | Shows the days of the neighbouring months in the calendar |
| `show-week-numbers` | Boolean |  | false | Adds the ISO 8601 week numbers to the calendar |
| `size` | String |  | 'sm' | Font size of the field and the panel. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `text-field-props` | Object |  | {} | Further [text field](https://bcq-ui.brandcompete.com/forms/text-field/) props, e.g. `{ borderWidth: 2 }` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the selected day and time |
| `view` | String |  | 'clock' | The time part of the panel: `clock` (a clock face, as in the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/): the hours first, then the minutes and seconds) or `columns` (scrollable lists of hours, minutes and seconds) |
| `weekday-format` | String |  | 'short' | Length of the calendar's weekday names, one of `'narrow'`, `'short'` or `'long'` |
| `width` | String |  | '20em' | Width of the field without `block` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String\|Array\|null | Emitted when the value is final and differs from the last one: when the panel closes after picking, on clearing, on `select()`, and after typing on Enter or leaving the field. Unlike `update:value` not on every pick or typed character, e.g. for saving |
| `invalid` | String | Emitted with the typed text when it is reverted on Enter or leaving the field, because it isn't a date and time that can be picked |
| `update:month` | String | Emitted on updating the `v-model:month`, when the calendar moves to another month |
| `update:value` | String\|Array\|null | Emitted on updating the `v-model:value`: on picking a day (with the time it keeps or gets) or a time once there is a day, on typing a valid date and time and on clearing. With `range` only for a complete, valid pair (or `[]` on clearing) |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible`, when the panel opens or closes |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `day` | The content of a calendar day, see the [calendar](https://bcq-ui.brandcompete.com/ui/calendar/)'s `day` slot |
| `footer` | Below the calendar and the time, e.g. for a Now button. Slot props: `select(value)` (sets a date and time), `clear()` and `close()` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the panel |
| `close()` | - | Closes the panel |
| `toggle()` | - | Opens or closes the panel |
| `focus()` | - | Focuses the text field |
| `clear()` | - | Clears the value |
| `select(value)` | - | Sets the date and time (`'YYYY-MM-DDTHH:mm'`, with `range` an array of two) |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="meeting" label="Meeting" hint="Type a date and a time or pick them" clearable @change="lastChange = $event" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ meeting || '-' }}, last change: {{ lastChange || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="appointment" label="Appointment" hint="From now on, every 15 minutes" :min="now()" :minute-step="15" default-time="09:00" color="success" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ appointment || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="departure" label="Departure (12-hour clock)" :hour12="true" view="columns" color="discovery" variant="soft">
          <template v-slot:footer="{ select, clear }">
            <bc-container :class="['text-center']">
              <bc-btn size="sm" variant="soft" color="discovery" elevation="none" :class="['m-1']" @click="select(now())">Now</bc-btn>
              <bc-btn size="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">Clear</bc-btn>
            </bc-container>
          </template>
        </bc-date-time-picker>
        <p :class="['mt-2', 'opacity-70']">Value: {{ departure || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-date-time-picker v-model:value="logEntry" label="Logged at" format="yyyy-MM-dd" seconds />
        <p :class="['mt-2', 'opacity-70']">Value: {{ logEntry || '-' }}</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      meeting: '2026-12-17T14:30',
      lastChange: null,
      appointment: null,
      departure: null,
      logEntry: '2026-12-17T08:05:30'
    }
  },
  methods: {
    // values are local 'YYYY-MM-DDTHH:mm' strings
    now () {
      const date = new Date()
      const pad = value => String(value).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
    }
  }
}
</script>
```
