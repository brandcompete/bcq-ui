# Date Picker (`bc-date-picker`)

Docs: https://bcq-ui.brandcompete.com/forms/date-picker/

The `date-picker` component is a [text field](https://bcq-ui.brandcompete.com/forms/text-field/) that opens a [calendar](https://bcq-ui.brandcompete.com/ui/calendar/) in a [popover](https://bcq-ui.brandcompete.com/ui/popover/), for a single date or with `range` a date range, bound with `v-model:value` as ISO strings. Dates can be picked or typed: the `format` defaults to the `locale`'s (e.g. `dd.mm.yyyy`) and the value follows as soon as the text is a valid date. It supports every calendar option (`min`, `max`, `disabled-dates`, several `months`), a `footer` slot for presets, and ArrowDown, Enter and Escape on the keyboard. For times, use the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/).

## `<bc-date-picker>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String\|Array |  | undefined | The selected date as an ISO string (`'2026-12-02'`; with `type` month `'2026-12'`, year `'2026'`), or with `range` an array of two ISO strings in ascending order. Cleared, it is `null` (`[]` with `range`) |
| `v-model:month` | String |  | undefined | The (first) month shown in the calendar, as `'YYYY-MM'`. Without it the calendar opens on the month of the selected date, or on the current month |
| `v-model:visible` | Boolean |  | false | Whether the calendar is open |
| `allow-disabled-in-range` | Boolean |  | false | With `range`: lets a range span disabled dates. By default a range can't cross one: once the start is picked, the days beyond the nearest disabled date are disabled, and such a typed range is refused |
| `block` | Boolean |  | true | Takes the full width of its container, otherwise it is `width` wide |
| `calendar-props` | Object |  | {} | Further [calendar](https://bcq-ui.brandcompete.com/ui/calendar/) props, e.g. `{ roundness: 'md', labels: { ... } }` |
| `clearable` | Boolean |  | false | Shows a clear icon in the field |
| `close-on-select` | Boolean |  | true | Closes the calendar once a date (or with `range` the end of the range) is picked |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), used by the calendar |
| `day-class` | Function |  | undefined | Extra CSS classes for a calendar day: a function receiving the ISO date and returning a class, an array or `null`, see the [calendar](https://bcq-ui.brandcompete.com/ui/calendar/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `disabled-dates` | Array\|Function |  | undefined | Dates that can't be picked or typed: an array of ISO strings, or a function receiving an ISO string and returning `true` for a disabled date. Days only, not with `type` month or year |
| `editable` | Boolean |  | true | Dates can be typed into the field (in `format`). With `false` they can only be picked |
| `error` | Boolean |  | false | Shows the field in the error state |
| `first-day-of-week` | Number |  | 1 | The first column of the calendar's weeks, `0` (Sunday) to `6` (Saturday) |
| `format` | String |  | undefined | How dates are shown and typed, with the tokens `yyyy`, `yy`, `MMMM` (month name), `MMM` (short month name), `MM`, `M`, `dd` and `d`, e.g. `'dd.MM.yyyy'` or `'d MMM yyyy'`; month names are in the `locale`'s language, and typing takes the long or short name, in any case. Defaults to the numeric date format of `locale` (`'dd/MM/yyyy'` for `en-GB`, `'MM/dd/yyyy'` for `en-US`); with `type` month to its numeric month format (`'MM/yyyy'`), with year to `'yyyy'`. Typing is lenient: single digits, a 2-digit year and spaces around the separators are accepted |
| `hint` | String |  | undefined | The text field's hint |
| `icon` | String |  | 'calendar-month' | The field's icon, which also opens and closes the calendar |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | The text field's label |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `locale` | String |  | undefined | BCP 47 locale of the default `format` and the calendar's month and weekday names, e.g. `'de-DE'`. Defaults to the browser's locale |
| `mask` | Boolean |  | false | Typed dates follow an input mask made from `format` (both dates and the `separator` with `range`): only digits can be typed and the separators are inserted, e.g. `##.##.####` for `dd.MM.yyyy`; days and months then always have two digits (`d` and `M` count as `dd` and `MM`). A `mask` in `text-field-props` is replaced |
| `max` | String |  | undefined | The latest date that can be picked or typed, as an ISO string. With `type` month or year only its month or year counts |
| `max-range` | Number |  | undefined | With `range`: the longest range in days, both ends included, e.g. `90` |
| `min` | String |  | undefined | The earliest date that can be picked or typed, as an ISO string. With `type` month or year only its month or year counts |
| `min-range` | Number |  | undefined | With `range`: the shortest range in days, both ends included, e.g. `3` for a stay of at least two nights |
| `months` | Number |  | 1 | Number of months shown side by side in the calendar |
| `months-before` | Number |  | 0 | With `months`: how many of the shown months come before the selected (or current) month, for picking past ranges |
| `month-year-picker` | Boolean |  | true | The month title is a button that switches to a month grid, whose year title switches to a year grid, for jumping to distant dates (e.g. a birthday) |
| `name` | String |  | undefined | The input's `name` |
| `placeholder` | String |  | undefined | The field's placeholder. Defaults to `format` in lowercase (e.g. `dd.mm.yyyy`, twice with `range`) |
| `placement` | String |  | 'bottom-start' | Where the calendar opens, one of the [popover](https://bcq-ui.brandcompete.com/ui/popover/) placements |
| `popover-props` | Object |  | {} | Further [popover](https://bcq-ui.brandcompete.com/ui/popover/) props, e.g. `{ elevation: 'md', teleportTo: false }`. The panel is at least as wide as the field (`{ matchAnchorWidth: false }` turns that off) |
| `presets` | Array |  | [] | Buttons below the calendar picking a value, as `{ label, value }` objects: `value` is an ISO string (with `range` an array of two) or a function returning one when clicked, e.g. for `'Last 7 days'` relative to today. A preset whose value can't be picked (`min`, `max`, `disabled-dates`, the range rules) is disabled; picking it closes the calendar as picking a date does (`close-on-select`) |
| `range` | Boolean |  | false | Picks a date range: two clicks in the calendar, or two dates typed with the `separator` between them. `value` is then an array of two dates. Only with `type` date |
| `readonly` | Boolean |  | false | Shows the value without letting it change |
| `roundness` | String |  | 'sm' | Text field roundness. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the ISO date, or with `range` the array of both dates, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `separator` | String |  | ' – ' | Between the two dates of a range in the field. Typing also accepts a spaced hyphen (`' - '`) |
| `show-outside-days` | Boolean |  | true | Shows the days of the neighbouring months in the calendar |
| `show-week-numbers` | Boolean |  | false | Adds the ISO 8601 week numbers to the calendar |
| `size` | String |  | 'sm' | Font size of the field and the calendar. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `text-field-props` | Object |  | {} | Further [text field](https://bcq-ui.brandcompete.com/forms/text-field/) props, e.g. `{ borderWidth: 2 }` |
| `type` | String |  | 'date' | What is picked: `'date'` (a day), `'month'` (the calendar shows the months, the value is `'YYYY-MM'`) or `'year'` (the years, `'YYYY'`) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, used for the selected dates |
| `weekday-format` | String |  | 'short' | Length of the calendar's weekday names, one of `'narrow'`, `'short'` or `'long'` |
| `width` | String |  | '16em' | Width of the field without `block` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String\|Array\|null | Emitted when the value is final and differs from the last one: on picking, on clearing, and after typing on Enter, leaving the field or closing. Unlike `update:value` not on every typed date, e.g. for saving |
| `invalid` | String | Emitted with the typed text when it is reverted on Enter, leaving the field or closing, because it isn't a date (or range) that can be picked |
| `update:value` | String\|Array\|null | Emitted on updating the `v-model:value`: on picking, on typing a valid date (or range) and on clearing |
| `update:month` | String | Emitted on updating the `v-model:month`, when the calendar moves to another month |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible`, when the calendar opens or closes |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `day` | The content of a calendar day, see the [calendar](https://bcq-ui.brandcompete.com/ui/calendar/)'s `day` slot |
| `footer` | Below the calendar, e.g. for preset buttons. Slot props: `select(value)` (picks a date or a range), `clear()` and `close()` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the calendar |
| `close()` | - | Closes the calendar |
| `toggle()` | - | Opens or closes the calendar |
| `focus()` | - | Focuses the text field |
| `focusCalendar()` | - | Opens the calendar and moves the focus into it |
| `clear()` | - | Clears the value |
| `select(value)` | - | Picks a date (an ISO string) or with `range` a range (an array of two) |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6">
        <bc-date-picker v-model:value="date" label="Date" clearable editable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ date || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6">
        <bc-date-picker v-model:value="period" label="Period" :months="2" :disabled-dates="isWeekend" range clearable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ period.length ? period.join(' to ') : '-' }} (weekends are disabled)</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      date: new Date().toISOString().slice(0, 10),
      period: []
    }
  },
  methods: {
    // dates are ISO strings ('YYYY-MM-DD'), parsed here as local dates
    isWeekend (date) {
      const [year, month, day] = date.split('-').map(part => parseInt(part, 10))
      const weekday = new Date(year, month - 1, day).getDay()
      return weekday === 0 || weekday === 6
    }
  }
}
</script>
```
