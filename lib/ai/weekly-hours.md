# Weekly Hours (`bc-weekly-hours`)

Docs: https://bcq-ui.brandcompete.com/forms/weekly-hours/

The `weekly-hours` [component](https://bcq-ui.brandcompete.com/forms/) is a form field for hours that repeat every week: opening hours of a shop, a doctor's appointments, an employee's working hours. Every weekday is open or closed and can have several times, e.g. with a lunch break, and a day's hours can be copied to others. Overlapping hours are reported. With `readonly` it shows the hours on a website, also with "Open now, closes at 18:00". For dates, use the [calendar](https://bcq-ui.brandcompete.com/ui/calendar/).

## `<bc-weekly-hours>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Object |  | undefined | The hours by weekday: `{ monday: [{ from: '09:00', to: '12:00' }, { from: '13:00', to: '18:00' }], tuesday: [] }`, 24-hour times. Missing or empty days are closed; `to: '00:00'` is the end of the day, so `00:00` to `00:00` is the whole day. Emitted with all seven days |
| `copyable` | Boolean |  | true | A button per day copying its hours to other days |
| `default-slots` | Array |  | [{ from: '09:00', to: '17:00' }] | The hours a day gets when it is switched on for the first time |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `first-day-of-week` | Number |  | 1 | The first day in the list, from `0` (Sunday) to `6` |
| `grouped` | Boolean |  | false | With `readonly`: days in a row with the same hours share a line, e.g. Monday – Friday |
| `hint` | String |  | undefined | A text below the component; a failed rule's message replaces it |
| `hour12` | Boolean |  | null | 12-hour times with AM and PM; by default what the `locale` uses |
| `icon-add` | String |  | 'plus' | Icon of the button adding hours to a day |
| `icon-copy` | String |  | 'content-copy' | Icon of the copy button |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-remove` | String |  | 'close' | Icon of the button removing hours |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the component can't be clicked or focused, without the disabled look |
| `label` | String |  | undefined | The label above the days; without one, set an `aria-label` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ add: 'Add hours', allDays: 'All days', apply: 'Copy', closed: 'Closed', closedNow: 'Closed now', closesAt: 'closes at {time}', closesOn: 'closes {day} at {time}', copied: 'Copied', copy: 'Copy to other days', copyDay: 'Copy {day} to', from: 'from', incomplete: 'Enter both times', invalid: 'Some hours need to be corrected', openAllDay: 'Open 24 hours', openNow: 'Open now', opensAt: 'opens at {time}', opensOn: 'opens {day} at {time}', order: 'The end is before the start', overlap: 'These hours overlap', remove: 'Remove hours', to: 'to' }`. The weekdays come from the `locale` |
| `locale` | String |  | undefined | Language of the weekdays and the clock, e.g. `'de-DE'`; the browser's by default |
| `max-slots` | Number |  | 4 | The most hours (from and to) per day |
| `minute-step` | Number |  | 5 | The steps of the minutes that can be chosen |
| `name` | String |  | undefined | The `name` of a hidden input with the hours as JSON, for native forms |
| `overnight` | Boolean |  | false | Allows hours past midnight, e.g. `18:00` to `02:00`; they belong to the day they start on |
| `readonly` | Boolean |  | false | Only shows the hours as a list, with today in bold |
| `rules` | Array |  | [] | Validation rules, checked in order; the first failed rule's message replaces the hint. `'required'` needs an open day; functions get the hours (`null` with every day closed) and return `true`, a message or a Promise. See the [async form](https://bcq-ui.brandcompete.com/forms/async-form/). Overlapping, reversed and incomplete hours always fail |
| `show-status` | Boolean |  | false | Shows whether it is open now and when that changes, e.g. Open now, closes at 18:00 |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `time-zone` | String |  | undefined | Where the hours apply, e.g. `'Europe/Berlin'`, so that the status and today are right for visitors elsewhere; by default the visitor's own time zone |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()` |
| `view` | String |  | 'clock' | How times are picked: `clock` or `columns`, as in the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Object | Emitted on updating the `v-model:value`, with all seven days |

### Slots

| Slot | Description |
| --- | --- |
| `status` | The status with `show-status`; gets `text` and `state`: `{ open, always, day, time, soon }`, with the day and time of the next change |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-weekly-hours v-model:value="hours" label="Opening hours" />
    <bc-heading :margin="['mt-4', 'mb-2']">On the website</bc-heading>
    <!-- time-zone: where the shop is, so "Open now" is right for every visitor -->
    <bc-weekly-hours :value="hours" readonly grouped show-status time-zone="Europe/Berlin" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // days left out are closed
      hours: {
        monday: [{ from: '09:00', to: '12:00' }, { from: '13:00', to: '18:00' }],
        tuesday: [{ from: '09:00', to: '18:00' }],
        wednesday: [{ from: '09:00', to: '18:00' }]
      }
    }
  }
}
</script>
```
