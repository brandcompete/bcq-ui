# Time Picker (`bc-time-picker`)

Docs: https://bcq-ui.brandcompete.com/forms/time-picker/

The `time-picker` component is a [text field](https://bcq-ui.brandcompete.com/forms/text-field/) that opens a clock face, or scrollable columns for hours, minutes and optionally seconds with `view="columns"`, in a [popover](https://bcq-ui.brandcompete.com/ui/popover/), bound with `v-model:value` as a 24-hour string (`'14:30'`). Times can be picked or typed (`9:30`, `0930`, `9.30 pm`); the 12- or 24-hour display and the AM/PM words follow the `locale`. Limit the choice with `min`, `max` and `minute-step`, and add buttons such as Now with the `footer` slot. For dates, use the [date picker](https://bcq-ui.brandcompete.com/forms/date-picker/).

## `<bc-time-picker>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String\|Array |  | undefined | The time as a 24-hour string, `'HH:mm'` (`'14:30'`), or with `seconds` `'HH:mm:ss'`. No date and no timezone. Cleared, it is `null`. With `range` two such times, from and to (`['09:00', '17:00']`), or `[]` |
| `v-model:visible` | Boolean |  | false | Whether the panel is open |
| `block` | Boolean |  | true | Takes the full width of its container, otherwise it is `width` wide |
| `clearable` | Boolean |  | false | Shows a clear icon in the field |
| `close-on-select` | Boolean |  | true | Closes the panel after `select()` (e.g. a button in the `footer` slot). Picking in the columns keeps it open |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the selected options |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `disabled-times` | Array\|Function |  | undefined | Times that can't be picked or typed: an array of `'HH:mm'` times and `['HH:mm', 'HH:mm']` intervals (both ends included, e.g. `[['12:00', '13:00']]` for a lunch break), or a function getting a time in the value's format and returning `true` to disable it. An hour is disabled when none of its times on the steps can be picked |
| `editable` | Boolean |  | true | Times can be typed into the field. With `false` they can only be picked |
| `error` | Boolean |  | false | Shows the field in the error state |
| `hint` | String |  | undefined | The text field's hint |
| `hour12` | Boolean |  | null | `true` for a 12-hour clock with an AM/PM column, `false` for 24 hours. `null` follows the `locale` (e.g. 12 hours for `en-US`, 24 for `de-DE`) |
| `icon` | String |  | 'clock-outline' | The field's icon, which also opens and closes the panel |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | The text field's label |
| `labels` | Object |  | { hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', period: 'AM/PM', from: 'From', to: 'To' } | Accessible labels of the columns, and the titles of the two panels of a `range`. Keys left out keep their default |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `locale` | String |  | undefined | BCP 47 locale of the clock (12 or 24 hours, unless `hour12`) and of the AM/PM words, e.g. `'ko-KR'`. Defaults to the browser's locale |
| `max` | String |  | undefined | The latest time that can be picked or typed, `'HH:mm'` or `'HH:mm:ss'` |
| `min` | String |  | undefined | The earliest time that can be picked or typed, `'HH:mm'` or `'HH:mm:ss'`. Without a value, picking starts from it |
| `minute-step` | Number |  | 1 | The minutes offered, e.g. `15` for 00, 15, 30 and 45. Typed times must be on a step too |
| `name` | String |  | undefined | The input's `name` |
| `placeholder` | String |  | undefined | The field's placeholder. Defaults to `hh:mm` (`hh:mm:ss` with `seconds`, plus AM/PM for a 12-hour clock) |
| `placement` | String |  | 'bottom-start' | Where the panel opens, one of the [popover](https://bcq-ui.brandcompete.com/ui/popover/) placements |
| `popover-props` | Object |  | {} | Further [popover](https://bcq-ui.brandcompete.com/ui/popover/) props, e.g. `{ elevation: 'md', teleportTo: false }`. The panel is at least as wide as the field (`{ matchAnchorWidth: false }` turns that off) |
| `range` | Boolean |  | false | Picks a from and a to time in two panels side by side; the value is then an array of both. The to time can't be before the from time (no ranges over midnight). The value changes once both are picked; typed ranges are split at `separator` or a spaced hyphen. Enter on the from panel's last column or dial moves on to the to panel |
| `readonly` | Boolean |  | false | Shows the value without letting it change |
| `roundness` | String |  | 'sm' | Text field roundness. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the `'HH:mm'` string, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `second-step` | Number |  | 1 | With `seconds`: the seconds offered, e.g. `5` |
| `seconds` | Boolean |  | false | Adds a seconds column; the value is then `'HH:mm:ss'` |
| `separator` | String |  | ' – ' | With `range`: between the two times in the field |
| `size` | String |  | 'sm' | Font size of the field and the panel. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `text-field-props` | Object |  | {} | Further [text field](https://bcq-ui.brandcompete.com/forms/text-field/) props, e.g. `{ borderWidth: 2 }` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the selected options |
| `view` | String |  | 'clock' | The panel: `clock` (a clock face: pick or drag the hand, the hours first, then the minutes and seconds; a 24-hour clock has the hours 13-23 and 00 on an inner ring; arrow keys move the hand, PageUp/PageDown by five) or `columns` (scrollable lists of hours, minutes and seconds) |
| `width` | String |  | undefined | Width of the field without `block`. Defaults to a width that fits the time (wider with seconds, AM/PM or `clearable`) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String\|Array\|null | Emitted when the value is final and differs from the last one: when the panel closes after picking, on clearing, on `select()`, and after typing on Enter or leaving the field. Unlike `update:value` not on every pick or typed time, e.g. for saving |
| `invalid` | String | Emitted with the typed text when it is reverted on Enter or leaving the field, because it isn't a time (or range) that can be picked |
| `update:value` | String\|Array\|null | Emitted on updating the `v-model:value`: on every pick in the columns, on typing a valid time and on clearing. With `range` only for a complete, valid pair (or `[]` on clearing) |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible`, when the panel opens or closes |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `footer` | Below the columns, e.g. for a Now button. Slot props: `select(value)` (sets a time), `clear()` and `close()` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the panel |
| `close()` | - | Closes the panel |
| `toggle()` | - | Opens or closes the panel |
| `focus()` | - | Focuses the text field |
| `clear()` | - | Clears the value |
| `select(value)` | - | Sets the time (`'HH:mm'` or `'HH:mm:ss'`; an array of two with `range`) |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="alarm" label="Alarm" hint="Type a time or pick one on the clock" clearable @change="lastChange = $event" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ alarm || '-' }}, last change: {{ lastChange || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="meeting" label="Meeting" hint="Office hours, every 15 minutes" view="columns" min="08:00" max="18:00" :minute-step="15" color="success" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ meeting || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="start" label="Start (12-hour clock)" :hour12="true" color="discovery" variant="soft">
          <template v-slot:footer="{ select, clear }">
            <bc-container :class="['text-center']">
              <bc-btn size="sm" variant="soft" color="discovery" elevation="none" :class="['m-1']" @click="select(now())">Now</bc-btn>
              <bc-btn size="sm" variant="outline" elevation="none" :class="['m-1']" @click="clear">Clear</bc-btn>
            </bc-container>
          </template>
        </bc-time-picker>
        <p :class="['mt-2', 'opacity-70']">Value: {{ start || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-time-picker v-model:value="lap" label="Lap time" seconds :second-step="5" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ lap || '-' }}</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      alarm: '07:30',
      lastChange: null,
      meeting: '10:15',
      start: null,
      lap: '00:01:45'
    }
  },
  methods: {
    // values are 24-hour 'HH:mm' strings
    now () {
      const date = new Date()
      return [date.getHours(), date.getMinutes()].map(part => String(part).padStart(2, '0')).join(':')
    }
  }
}
</script>
```
