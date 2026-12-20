# Activity Heatmap (`bc-activity-heatmap`)

Docs: https://bcq-ui.brandcompete.com/ui/activity-heatmap/

The `activity-heatmap` [component](https://bcq-ui.brandcompete.com/ui/) shows a value per day as a grid of colored squares, one column per week, like a contribution graph: commits, workouts, practice time or sales. The levels are mixed from one theme or CSS color, spread up to the highest value or set by thresholds, with month and weekday names in any language, a legend and tooltips. Any date range works, and the grid is a keyboard-navigable table whose days screen readers hear with their values.

## `<bc-activity-heatmap>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:selected` | String |  | undefined | The selected date (ISO, `'2026-12-20'`), with `selectable` |
| `cell-size` | Number |  | 12 | A day's size in pixels |
| `color` | String |  | 'success' | A [UI color](https://bcq-ui.brandcompete.com/content/colors/) (both themes' solid shades) or any CSS color; the levels are mixed from it and the empty color |
| `date-format` | Object |  | { dateStyle: 'medium' } | `Intl.DateTimeFormat` options for the dates in the cells' names and tooltips |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `end` | String\|Date |  | undefined | The last day shown (ISO date or `Date`); today by default |
| `first-day-of-week` | Number |  | 0 | The first row: 0 Sunday, 1 Monday ... 6 Saturday |
| `format-value` | Function |  | undefined | `(value, date, formattedDate) => text` for the cells' names and tooltips, instead of `labels.cell` (e.g. for plurals) |
| `gap` | Number |  | 3 | The space between the days in pixels |
| `inert` | Boolean |  | false | Sets the component to inert |
| `item-date` | String |  | 'date' | The date's field name in the objects of a `values` array |
| `item-value` | String |  | 'value' | The value's field name in the objects of a `values` array |
| `labels` | Object |  | {} | Texts merged over `{ grid: 'Activity', cell: '{value} on {date}', less: 'Less', more: 'More' }`: `grid` names the grid for screen readers, `cell` is each day's name and tooltip, `less`/`more` the legend's ends |
| `levels` | Number |  | 5 | How many colors, the empty one included (2 to 10); the values are spread over them up to `max` |
| `locale` | String |  | undefined | The language of the month and weekday names, dates and numbers; the browser's by default |
| `max` | Number |  | undefined | The value of the darkest color; the highest value shown by default |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes for the days, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `selectable` | Boolean |  | false | A clicked day (or Enter/Space) becomes the selected one, marked with a ring |
| `show-legend` | Boolean |  | true | Shows the colors from less to more below the grid |
| `show-month-labels` | Boolean |  | true | Shows the month names above the weeks they start in |
| `show-weekday-labels` | Boolean |  | true | Shows every other weekday's name before the rows |
| `start` | String\|Date |  | undefined | The first day shown (ISO date or `Date`); a year before `end` by default |
| `thresholds` | Array |  | undefined | The lowest value of each level from 1 on, e.g. `[1, 5, 10, 20]`; replaces `levels` and `max` |
| `tooltip` | Boolean |  | true | Shows a day's text on hover and keyboard focus, through the app's [bc-tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) when there is one, else as the cell's `title` |
| `values` | Array\|Object |  | [] | The data: an array of `{ date, value }` objects (see `item-date`/`item-value`; values of one day are added up) or an object `{ '2026-12-20': 4 }`. Dates are ISO dates (a date-time keeps its date as written), `Date` objects or timestamps |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:selected` | String | Emitted on updating the `v-model:selected` |
| `select` | Object | Emitted with `{ date, value }` when a day is clicked or chosen with Enter/Space, also without `selectable` |
| `bc-tooltip:show` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted with `{ target, content, placement, size }` to show a day's tooltip, when a `bc-tooltip` listens |
| `bc-tooltip:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted to hide it again |

### Slots

| Slot | Description |
| --- | --- |
| `summary` | Text left of the legend, e.g. a total; scope: `{ total, days, max }` (the sum, the days with a value and the highest value shown) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-activity-heatmap :values="values" :labels="{ cell: '{value} commits on {date}' }" selectable v-model:selected="selected">
      <template v-slot:summary="{ total, days }">
        {{ total }} commits on {{ days }} days
      </template>
    </bc-activity-heatmap>
    <p :class="['text-sm', 'mt-2']">selected: {{ selected || 'none' }}</p>
    <!-- the app's tooltip shows each day's text; without it the days get a title -->
    <bc-tooltip />
  </bc-container>
</template>
<script>
const pad = value => String(value).padStart(2, '0')

export default {
  name: 'PageExample',
  data () {
    // random values for the last year; in an app they come from its data, e.g. { '2026-12-20': 4 }
    const values = {}
    const today = new Date()
    for (let back = 0; back < 365; back++) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back)
      if (Math.random() < 0.6) {
        values[`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`] = Math.ceil(Math.random() * 10)
      }
    }
    return {
      values,
      selected: null
    }
  }
}
</script>
```
