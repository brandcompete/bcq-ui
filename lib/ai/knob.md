# Knob (`bc-knob`)

Docs: https://bcq-ui.brandcompete.com/forms/knob/

The `knob` [component](https://bcq-ui.brandcompete.com/forms/) is a rotary control for values in a range, such as volume, gain or a thermostat. Users turn it by dragging around its center (or up and down with `drag-mode="vertical"`), with the mouse wheel, or with the arrow, Page Up/Down, Home and End keys. The value is a `v-model` between `min` and `max` in `step`s, shown in the middle and formatted by `value-template`; the default slot can replace it. `angle-range`, tick marks, sizes and the UI colors shape its look; `appearance="cap"` draws a physical knob instead, as on the amp below and the [pedalboard](https://bcq-ui.brandcompete.com/ui/pedalboard/)'s pedals. Screen readers announce it as a slider.

## `<bc-knob>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number |  | undefined | The value, clamped between `min` and `max` and snapped to `step`; without one the knob starts at `min` |
| `angle-range` | Number |  | 270 | Degrees of travel from `min` to `max`, centered at the top (up to 360) |
| `appearance` | String |  | 'arc' | `'arc'`: a track with the value arc and a thumb, in `color`/`variant`. `'cap'`: a physical knob (a knurled cap with a pointer) turning with the value, the active `ticks` still in the color, the value text hidden (the default slot still shows). The colors are `cap-color` and `cap-pointer-color` |
| `cap-arc` | Boolean |  | false | With `appearance="cap"`, also draws the track and the value arc (in `color`/`variant`) around the cap, as on audio plugins; the cap gets smaller to leave room for it |
| `cap-color` | String |  | undefined | With `appearance="cap"`, the cap's color, any CSS color (e.g. `'#8b1a1a'`); its shading, ridges and highlight follow it. A dark cap by default |
| `cap-pointer-color` | String |  | undefined | With `appearance="cap"`, the color of the cap's pointer line, any CSS color. Cream by default; a thin dark edge keeps it visible on light caps |
| `color` | String |  | 'primary' | Color of the value arc, thumb and active ticks. One of the UI [colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `drag-mode` | String |  | 'circular' | `'circular'`: the value follows the pointer's angle around the center; `'vertical'`: dragging up or down turns the knob (Shift for ten times finer steps) |
| `error` | Boolean |  | false | Shows the error state |
| `hint` | String |  | undefined | Optional hint under the knob, read by screen readers as its description; a failed rule's message replaces it |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `inner-label` | Boolean |  | true | Shows the value (formatted by `value-template`) in the middle |
| `label` | String |  | undefined | Optional label above the knob, which also names it for screen readers |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ knob: 'Knob' }`, the name when there is no `label` |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `led-color` | String |  | undefined | Any CSS color for the `led-ticks`; without it, the `color` |
| `led-ticks` | Boolean |  | false | With `appearance="cap"`: the ticks become a ring of LEDs, those up to the value lit with a glow; `ticks` sets how many |
| `max` | Number |  | 100 | The highest value |
| `min` | Number |  | 0 | The lowest value |
| `min-max-labels` | Boolean |  | false | Shows `min` and `max` under the ends of the arc |
| `name` | String |  | undefined | Renders a hidden input with this name and the value, for form submissions |
| `readonly` | Boolean |  | false | The value can't be changed, but the knob stays focusable and readable |
| `rules` | Array |  | [] | Validation rules for the value, checked in order; the first failed rule's message replaces the hint and marks the knob invalid. Strings (`'required'`), objects (e.g. `{ max: 8 }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `show-ticks` | Boolean |  | false | Shows tick marks around the arc; those up to the value take the `color` |
| `size` | String |  | 'md' | The knob's diameter: `'xs'`, `'sm'`, `'md'`, `'lg'` or `'xl'` (4, 5.5, 7.5, 10 and 12.5rem); the `--bc-knob-diameter` CSS variable sets any size |
| `step` | Number |  | 1 | The value's increment; arrow keys and the wheel move by one step, PageUp/PageDown by ten |
| `thickness` | Number |  | 8 | Width of the arc, in hundredths of the diameter |
| `ticks` | Number |  | 10 | Number of intervals between the tick marks (`show-ticks`) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change (also while dragging), `'submit'` only by the form or `validate()` |
| `value-template` | Function |  | undefined | Formats the shown value and the screen reader text, e.g. `value => value + '%'` |
| `variant` | String |  | 'solid' | One of the UI color variants: `'solid'`, `'soft'`, `'outline'` or `'ghost'` |
| `wheel` | Boolean |  | true | The mouse wheel turns the knob by one `step` while the pointer is on it; the page doesn't scroll meanwhile, also at `min` and `max` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Emitted on updating the `v-model:value`, also while dragging |
| `change` | Number | Emitted with the new value when a change is done: on releasing the pointer, and on every key press or wheel step |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The middle of the knob instead of the value; gets `{ value, text }`, `text` formatted by `value-template` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | undefined | Moves the keyboard focus to the knob |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="volume" label="Volume" :value-template="value => `${value}%`" @change="changed = $event" />
        <p :class="['mt-2', 'opacity-70']">Last change: {{ changed }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="gain" label="Gain" hint="Drag up or down, Shift for fine steps" :min="-24" :max="12" :step="0.5" drag-mode="vertical" color="info" show-ticks :ticks="12" :value-template="value => `${value} dB`" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2', 'text-center']">
        <bc-knob v-model:value="pan" label="Pan" size="lg" :min="-50" :max="50" :angle-range="180" variant="soft" min-max-labels>
          <template v-slot="{ value }">
            <strong>{{ value === 0 ? 'C' : `${value < 0 ? 'L' : 'R'}${Math.abs(value)}` }}</strong>
          </template>
        </bc-knob>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-2', 'text-center']">
        <!-- appearance cap: physical knobs, cap-color and cap-pointer-color set their colors -->
        <bc-knob v-model:value="tone" label="Tone" appearance="cap" size="sm" :min="0" :max="10" :step="0.5" show-ticks :ticks="10" min-max-labels />
        <bc-knob v-model:value="drive" label="Drive" appearance="cap" size="sm" :min="0" :max="10" :step="0.5" color="danger" show-ticks :ticks="10" min-max-labels cap-color="#8b1a1a" cap-pointer-color="#ffffff" :class="['ml-4']" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      volume: 65,
      changed: 65,
      gain: 0,
      pan: 0,
      tone: 5,
      drive: 7
    }
  }
}
</script>
```
