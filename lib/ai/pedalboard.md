# Pedalboard (`bc-pedalboard`, `bc-pedalboard-split`, `bc-stomp-box`)

Docs: https://bcq-ui.brandcompete.com/ui/pedalboard/

The `pedalboard` [component](https://bcq-ui.brandcompete.com/ui/) lines up guitar effect pedals, amps and cabinets and connects them with patch cables, which can show the signal flowing; pedals can be dragged to another place, off the board or onto it from a palette, into numbered empty slots, and a `<bc-pedalboard-split>` runs the signal through two parallel paths. Each `<bc-stomp-box>` has a name, a model, a color, jacks, an LED and a footswitch (`v-model:on`, also momentary or with tap tempo), and its `controls` are [knobs](https://bcq-ui.brandcompete.com/forms/knob/), selectors, toggles or faders. Expression pedals have a rocking treadle, tuners a screen, amps open their controls in a dialog. The board looks sleek as an audio plugin (`modern`), or classic, with `battle-worn` pedals showing chipped paint and scratches.

## `<bc-pedalboard>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:gaps` | Array |  | undefined | The empty slots among the pedals, by number (from 1), e.g. `[1]` for one before the first pedal; the chain updates it when a pedal is removed or moved into an empty slot, so a layout can be saved and restored. They count in `empty-slots`, the rest of which follow the last pedal |
| `v-model:selected-slot` | Number |  | undefined | With `selectable-slots`: the number of the selected empty slot (as shown, from 1), or `null`; it clears when that slot is filled |
| `v-model:empty-slots` | Number |  | 0 | The number of empty places, outlined as large as a pedal and numbered by their place on the board from 1 (on a `surface`, the room left for more): after the pedals, and where a pedal was removed or moved away (the pedals after it keep their places); it changes when a pedal is removed (+1) or put into an empty slot (-1). Fill them through the `empty` slot, e.g. with a button adding a pedal |
| `cable-color` | String |  | '#1c1c1c' | Any CSS color, for the cables |
| `cable-colors` | Array |  | [] | CSS colors for the cables in signal order (the guitar's first), repeated when there are more cables; instead of `cable-color` |
| `cables` | Boolean |  | true | Draws the patch cables between the pedals and plugs them into the jacks |
| `columns` | Number |  | undefined | At most this many pedals in a row (fewer where there is no room): the pedalboard is as wide as that many pedals and their gaps, centered |
| `direction` | String |  | 'ltr' | `ltr`: the signal runs from left to right, the first pedal is on the left; `rtl`: from right to left, as on a real board seen from above (pedals have their input jack on the right). The pedals' jacks follow it |
| `end-cables` | Boolean |  | true | Also draws the cables at the ends: into the first pedal's input from the `input-icon` and out of the last pedal's output to the `output-icon` |
| `icon-provider` | String |  | 'mdi' | The icon font of `input-icon` and `output-icon` |
| `input-icon` | String |  | 'guitar-electric' | The source at the start of the chain, a button (`input-click`) where the lead cable into the first pedal starts; empty for none |
| `labels` | Object |  | {} | Texts merged over the defaults: `{ cable: 'Cable into {name}', cables: 'Cables', chain: 'Effect chain', input: 'Input', output: 'Output', outputCable: 'Cable to the output', plugTip: '{cable}: click to plug it in', remove: 'Drop here to remove', slot: 'Empty slot {number}', unplugTip: '{cable}: click to pull it out' }` (the group's, the input/output buttons' and the selectable slots' names, the remove zone's text; with `unpluggable`, the cables' and their group's names and the tooltips) |
| `modern` | Boolean |  | true | The modern look, sleek as an audio plugin: dark satin enclosures tinted with each pedal's `color`, which becomes the accent (the knobs' value arcs, the LED bar, the model and the footswitch's glow), flat soft-touch footswitches, no screws; for every unit, split box and controls dialog of the board. `false` gives the classic look: painted metal, chrome footswitches and screws, with `battle-worn` |
| `output-icon` | String |  | 'speaker-multiple' | The destination at the end of the chain, a button (`output-click`) where the lead cable out of the last pedal ends; empty for none |
| `removable` | Boolean |  | false | With `reorderable`, a red zone across the bottom of the screen appears while a pedal is dragged: dropping it there (or Delete on its footswitch) emits `remove`, and the app removes the pedal from its array; in the chain an empty slot stays in its place, in a split's path the others close up. A `<bc-pedalboard-split>` goes with its paths (Delete on one of its footswitches) |
| `remove-icon` | String |  | 'delete-outline' | The icon of the remove zone (`icon-provider`) |
| `reorderable` | Boolean |  | false | The pedals can be dragged by their enclosure to another place in the chain (a dashed outline shows where it will land, the other pedals make room), or moved with Alt + the arrow keys on their footswitch; the chain emits `reorder`, and the app moves the pedal in its array. Dropped on an empty slot, the pedal takes that place and leaves its own empty. With a `<bc-pedalboard-split>`, a bar shows where it will go: a pedal can also go into a path, to the other path or out of it (Alt + up or down on its footswitch changes the path), and a split is dragged by its boxes, also into another split's path |
| `selectable-slots` | Boolean |  | false | A click (or Enter/Space) on an empty slot selects it, again deselects it (`v-model:selected-slot`); `insertPedal()` fills the selected slot first, e.g. from a click on a palette of spare pedals |
| `signal-color` | String |  | '#e8f7ff' | Any CSS color, for the `signal-flow` pulses before the first pedal that is on |
| `signal-flow` | Boolean |  | false | Pulses run along the cables in the signal's direction, after each pedal that is on in that pedal's color, so the chain shows which effects color the sound (still pulses under reduced motion) |
| `size` | String |  | 'md' | `xs`, `sm`, `md`, `lg` or `xl`: the size of the gaps and cables, and of the pedals without a `size` of their own; a board too narrow for one pedal scales everything down to fit |
| `surface` | String\|Boolean |  |  | Puts the pedals on a board: `slats` (an aluminium frame, dark carpet on slats; also `true`), `velcro` (one sheet, its color from `--bc-pedalboard-velcro`), `wood`, `perforated` (a steel plate with holes), `rails` (an open frame, the page showing between the rails), `flight-case`, `diamond-plate`, `stage` (a black floor with spike tape) or `the-shining` (the hexagon carpet of the hotel in the film). Each sets the color of the slots and end icons to suit it |
| `unpluggable` | Boolean |  | false | A click on a cable, or on its plug in the jack it goes into, pulls it out (it hangs from the jack it comes from), and a click on it or on the empty jack plugs it in again; a tooltip says so (the app's `<bc-tooltip>`, else a native title); no signal gets past it, so the units after it are disabled and gray (they can still be moved) until a split's other path brings the signal back. For the keyboard, the cables are one Tab stop (switches, arrows between them, Space or Enter) |
| `v-model:unplugged` | Array |  | [] | The cables pulled out, each named by the jack it went into: the unit's `name` (else its `model`) for its input, `'name:port'` for a split's other jacks (`return-a`, `return-b`), `'output'` for the cable to the output; the name stays with the unit when it moves |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `clear` | Object | `{ pedals: [{ name, model }] }`: `removeAll()` took every pedal off the board; the app empties its array |
| `change` | Object | `{ type, index, pedal: { name, model }, ... }`: every event of the pedals, repeated by the chain, with the pedal's index in the signal order (and `list`, as in `reorder`, for a pedal in a split's path). `type` is `on`, `expression`, `tempo` (with `value`), `control-input`, `control-change` (with `name` and `value`), `expression-change` (with `value`) or `hold` |
| `input-click` | MouseEvent | The `input-icon` was clicked |
| `insert` | Object | `{ index, list, data }`: a new pedal was dragged in (`startInsert()`; with a `<bc-pedalboard-split>` also into a path), added with `insertPedal()` or through an empty slot's `insert()`; the app puts its pedal made from `data` at `index` in that list (`[]`: its array; see `reorder`) |
| `output-click` | MouseEvent | The `output-icon` was clicked |
| `remove` | Object | `{ index, list, pedal: { name, model } }`: a pedal (or a split) was dropped on the remove zone or Delete was pressed on its footswitch (`removable`); the app removes it from that list (`[]`: its array; see `reorder`) |
| `reorder` | Object | `{ from, to, fromList, toList, order }`, emitted when a pedal was dropped at another place, moved into an empty slot or moved with the keyboard: `from` and `to` are the moved pedal's old and new index in signal order, `order` every pedal's old index in the new order, so the app can replace its array, e.g. `pedals = order.map(index => pedals[index])` (or move the one item: `pedals.splice(to, 0, pedals.splice(from, 1)[0])`). The lists matter with a `<bc-pedalboard-split>` (a split is one item of its list): `[]` is the chain, each `{ split, path }` steps into path `a` or `b` of the split at index `split`, so with a split item holding its paths the app finds a list with `list.reduce((items, step) => items[step.split][step.path], pedals)`; take both lists first, then move the item. `order` only comes when both are the same list |
| `update:empty-slots` | Number | Emitted on updating the `v-model:empty-slots` |
| `update:gaps` | Array | Emitted on updating the `v-model:gaps` |
| `update:selected-slot` | Number | Emitted on updating the `v-model:selected-slot` |
| `update:unplugged` | Array | Emitted on updating the `v-model:unplugged` |
| `bc-tooltip:show` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted with `{ target, content, placement, size }` to show what a click on a cable or a jack does (`unpluggable`), when a `bc-tooltip` listens |
| `bc-tooltip:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted to hide it again |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The `<bc-stomp-box>`es, in signal order (the reading and Tab order too): the guitar goes into the first one, the last one goes to the amp; a `<bc-pedalboard-split>` among them sends the signal through two paths of pedals and mixes them again |
| `empty` | The content of each empty slot, with `{ index, number, selected, insert }`: `index` is where a pedal put there goes in the signal order, `number` the slot's place on the board (from 1), `selected` whether it is the selected slot, `insert(data)` fills it (the chain emits `insert` with the data); without it the empty slots are hidden from screen readers |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `startInsert($event, data)` | - | Call it on a `pointerdown` on an element outside the chain (e.g. a palette of pedals; give it `touch-action: none`): a copy of the element follows the pointer, dropped into an empty slot or between two pedals (the others make room) it emits `insert` with `data`; the click that ends the drag doesn't reach the element |
| `removeAll()` | - | Takes every pedal off the board: their places stay as empty slots (`empty-slots` grows, the gaps clear) and the chain emits `clear` |
| `insertPedal(data, number)` | - | Emits `insert` for a new pedal: into the empty slot with that `number`, without it the selected slot (`selectable-slots`), else the first empty slot, else after the last pedal; e.g. for the click on a palette item |

## `<bc-pedalboard-split>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:mix` | Number |  | 5 | The merge box's mix knob, 0 (only path A) to 10 (only path B); the board only shows it, mixing the sound is the app's job |
| `v-model:mode` | String |  | 'both' | Which paths the signal runs through: `a`, `b` or `both`; the footswitches turn a path on or off (turning off the only one that is on switches to the other), a muted path is dimmed and its cables carry no `signal-flow` |
| `color` | String |  | '#3a3f47' | Any CSS color, for the split and merge boxes |
| `disabled` | Boolean |  | false | The footswitches and the mix knob can't be used |
| `labels` | Object |  | {} | Texts merged over the defaults: `{ split: 'A/B/Y', merge: 'Mix', mix: 'Mix', group: 'Parallel paths', path: 'Path {path}' }` (`split` is printed on the split box without a `name`, `group` names the group for screen readers, `path` the paths and their footswitches) |
| `led-color` | String |  | '#3ddc84' | Any CSS color, for the paths' LEDs; on a `modern` board also the boxes' accent (the LED bars, the footswitches' glow, the mix knob's arc) |
| `model` | String |  | undefined | The model, in the `change` events' `pedal` |
| `name` | String |  | undefined | Printed on the split box and naming the group for screen readers, instead of `labels.split` and `labels.group` |
| `text-color` | String |  | '#f2f2f2' | Any CSS color, for the boxes' lettering |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:mix` | Number | Emitted on updating the `v-model:mix` |
| `update:mode` | String | Emitted on updating the `v-model:mode` |

### Slots

| Slot | Description |
| --- | --- |
| `a` | The units of path A in signal order: `<bc-stomp-box>`es and `<bc-pedalboard-split>`s (splits nest), in a row that wraps where there is no room (the board scales down only when one unit and the boxes don't fit) |
| `b` | The units of path B, in the row below |

## `<bc-stomp-box>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:controls` | Array |  | [] | The controls: `{ name, label, type, min, max, step, ticks, options, value, disabled }` objects (`ticks` overrides the pedal's for a knob). `type` is `knob` (default; 0 to 10 in steps of 0.1 unless set), `selector` (a knob with click stops, the `options`' labels around it), `toggle` (a 2 or 3-way mini switch between the `options`, off/on without them) or `fader` (a vertical slider, as on a graphic EQ; a pedal with only faders has up to eight in a row). `options` are strings/numbers or `{ value, label }`. The v-model gets a new array with the changed control's new `value` |
| `v-model:expression` | Number |  | 0 | With `type="expression"`: the treadle's position from 0 (heel down) to 100 (toe down) |
| `v-model:on` | Boolean |  | false | Whether the effect is on: the footswitch toggles it and the LED shows it |
| `v-model:tempo` | Number |  | undefined | A tempo in beats per minute: the LED blinks at it while the pedal is on (e.g. a delay's or tremolo's speed); with `tap-tempo` the taps set it |
| `aspect-ratio` | String |  | undefined | The enclosure's proportions, e.g. `'1/1'`; by default `'4/7'`, a compact pedal's, for every type but the amp head (`'13/8'`) and the cabinet (`'1/1'`), so all pedals have the same size. Content that needs more room makes it taller |
| `battle-worn` | Boolean |  | false | Chipped paint, scratches, rubbed edges, boot wear around the footswitch and a partly rubbed-off name; the classic look only (ignored on a `modern` board) |
| `cents` | Number |  | 0 | `type="tuner"`: how far the note is off, -50 to 50 (lights a segment of the meter, the middle one green within 3 cents) |
| `color` | String |  | 'primary' | The enclosure's color: one of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) (with its own lettering color, following the theme) or any CSS color (the lettering is then dark or white, whichever contrasts better) |
| `direction` | String |  | undefined | `ltr` (input jack on the left, output on the right) or `rtl` (the other way round, as on real pedals); inside a `<bc-pedalboard>` the chain's direction, else `ltr` |
| `disabled` | Boolean |  | false | The footswitch, knobs and treadle can't be used |
| `footswitch` | String |  | 'latch' | `latch`: a press turns the effect on or off; `momentary`: it is on only while the footswitch is held (a boost or a kill switch). A long press emits `hold` instead of switching |
| `image` | String |  | undefined | Artwork on the enclosure: an image URL or any CSS image (`url()`, a gradient), covering it under the enclosure's shading; `color` shows while it loads and colors the `signal-flow` pulses, and the lettering gets a shadow; `battle-worn` wears the artwork too. Pedals only, not an amp or a cabinet |
| `inert` | Boolean |  | false | Makes the pedal inert |
| `input-jack` | Boolean |  | true | Shows the input jack, on the side the signal comes from (see `direction`) |
| `knob-props` | Object |  | {} | Props for every [knob](https://bcq-ui.brandcompete.com/forms/knob/), merged over the pedal's defaults (`appearance: 'cap'`, `size: 'xs'`, 0 to 10 in steps of 0.1), e.g. `{ capColor: '#eee', showTicks: true }` |
| `labels` | Object |  | {} | Texts merged over `{ pedal: 'pedal', footswitch: 'on', led: 'check', input: 'in', output: 'out', expression: 'expression', tap: 'tap', tempo: '{bpm} BPM', amp: 'amplifier', cabinet: 'cabinet', controls: 'controls', power: 'power', tuner: 'tuner', cents: '{note}, {cents} cents' }`: `led`, `input`, `output` and `tap` are printed on the pedal (an empty `led` hides the LED's caption), the others name the pedal, its footswitch and its treadle for screen readers, after the `name` |
| `led-color` | String |  | '#ff3b1f' | Any CSS color, for the LED and the knobs' `led-ticks` in the classic look (on a `modern` board the LED bar is in the pedal's `color`) |
| `led-ticks` | Boolean |  | false | The knobs' ticks (not the selectors') become rings of LEDs in the `led-color`, lit up to the value; a number of `ticks` sets how many |
| `model` | String |  | undefined | The model, printed under the name |
| `name` | String |  | undefined | The pedal's name, printed in large letters, e.g. `Overdrive` |
| `note` | String |  | 'E' | `type="tuner"`: the note on the screen. The tuner only shows it: the app sets it (and `cents`) from the guitar's pitch |
| `output-jack` | Boolean |  | true | Shows the output jack, on the side the signal goes to (see `direction`) |
| `seed` | Number |  | undefined | Picks one of the battle wear patterns; by default it comes from the name, model and color, so a pedal always looks the same |
| `size` | String |  | undefined | `xs`, `sm`, `md`, `lg` or `xl`; inside a `<bc-pedalboard>` the chain's size, else `md` |
| `tap-tempo` | Boolean |  | false | Adds a small tap switch next to the footswitch: its taps set `v-model:tempo` (the average of the last intervals), announced to screen readers |
| `text-color` | String |  | undefined | Any CSS color, for the lettering, instead of the one that comes with `color` |
| `ticks` | Boolean\|Number |  | false | Ticks around the knobs (not the selectors), printed in the lettering color: `true` for every tenth of the range, a number for that many steps; a control's own `ticks` overrides it |
| `type` | String |  | 'stomp' | `stomp`, `expression` (a wah, volume or pitch pedal: a rocking treadle carrying the name), `amp` (a head: as wide as a pedal but short (`13/8`), black tolex with a handle, metal corners and a strip of its faceplate in the `color`), `cabinet` (a straight 4x12, square (`1/1`)); both are centered in their row and have no label: their front opens a dialog with the logo plate, the `controls` (an IR loader's on a cabinet) and, on an amp, the pilot jewel and power switch for `v-model:on` or `tuner` (a screen showing `note` and `cents` while on). All have the same size |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `control-change` | Object | `{ name, value, pedal: { name, model } }`, emitted when a control was moved and let go (or moved with a key or the wheel); `pedal` is the pedal it belongs to |
| `control-input` | Object | `{ name, value, pedal: { name, model } }`, emitted on every move of a control (knob, selector, toggle or fader), while it moves; `name` is the control's `name`, else its `label`, else its index |
| `expression-change` | Object | `{ value, pedal: { name, model } }`, emitted when the treadle was moved and let go (or moved with a key or the wheel) |
| `hold` | Object | `{ pedal: { name, model } }`, emitted on a long press on the footswitch (which then doesn't switch), e.g. for a second function |
| `update:controls` | Array | Emitted on updating the `v-model:controls` |
| `update:expression` | Number | Emitted on updating the `v-model:expression` |
| `update:on` | Boolean | Emitted on updating the `v-model:on` |
| `update:tempo` | Number | Emitted on updating the `v-model:tempo` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Replaces the name and model, e.g. with a logo or artwork |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `openDialog()` | - | Opens the dialog with the pedal's controls, as a click on its name does; only for a pedal with `controls` and for an amp |
| `remove()` | - | Takes the pedal off a `removable` board, as Delete on its footswitch does: the board emits `remove` and its place stays as an empty slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the guitar goes into the first pedal (on the left), the last one goes to the amp; drag a pedal to move it, or
         onto the red zone to take it off the board -->
    <bc-pedalboard
      v-model:empty-slots="emptySlots"
      v-model:gaps="gaps"
      size="sm"
      reorderable
      removable
      @reorder="pedals = $event.order.map(index => pedals[index])"
      @insert="onInsert"
      @remove="onRemove">
      <bc-stomp-box
        v-for="pedal in pedals"
        :key="pedal.name"
        v-model:on="pedal.on"
        v-model:controls="pedal.controls"
        v-model:expression="pedal.expression"
        :type="pedal.type"
        :name="pedal.name"
        :model="pedal.model"
        :color="pedal.color"
        :battle-worn="battleWorn"
        @expression-change="last = `${$event.pedal.name}: ${$event.value}`"
        @control-change="last = `${$event.pedal.name}: ${$event.name} ${$event.value}`" />
      <!-- an empty slot: its insert() puts a pedal there (the board emits insert with the data) -->
      <template #empty="{ insert }">
        <span :class="['text-sm', 'opacity-70']">empty slot</span>
        <bc-btn size="sm" variant="outline" :disabled="!spares.length" @click="insert(spares[0])">
          {{ spares.length ? `add ${spares[0].name}` : 'no spare pedal' }}
        </bc-btn>
      </template>
    </bc-pedalboard>
    <bc-container :class="['mt-4', 'text-sm', 'text-center']">
      <bc-checkbox v-model:checked="battleWorn" label="battle-worn" :block="false" />
      <p :class="['opacity-70', 'mt-2']">
        {{ pedals.map(pedal => `${pedal.name}: ${pedal.on ? 'on' : 'off'}`).join(', ') }} · {{ emptySlots }} empty slot(s)
      </p>
      <p :class="['opacity-70']">{{ last }}</p>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      battleWorn: false,
      last: 'Turn a knob, stomp a footswitch or add the reverb',
      // four empty slots: two before the first pedal (gaps, by slot number) and the other two after the last one
      emptySlots: 4,
      gaps: [1, 2],
      pedals: [{
        name: 'Wah',
        model: 'BQ-W1',
        type: 'expression',
        color: '#2b2b2b',
        on: true,
        expression: 40,
        controls: []
      }, {
        name: 'Overdrive',
        model: 'BQ-OD3',
        color: '#f6c700',
        on: true,
        controls: [
          { name: 'level', label: 'Level', value: 6 },
          { name: 'tone', label: 'Tone', value: 5 },
          { name: 'drive', label: 'Drive', value: 7 }
        ]
      }, {
        name: 'Chorus',
        model: 'BQ-CH2',
        color: '#4ea6dc',
        on: false,
        controls: [
          { name: 'level', label: 'Level', value: 5 },
          { name: 'rate', label: 'Rate', value: 3 },
          { name: 'depth', label: 'Depth', value: 6 }
        ]
      }, {
        name: 'Delay',
        model: 'BQ-DL8',
        color: 'success',
        on: true,
        controls: [
          { name: 'level', label: 'Level', value: 5 },
          { name: 'time', label: 'Time', value: 4 },
          { name: 'repeat', label: 'Repeat', value: 6 }
        ]
      }],
      // pedals that can go into an empty slot; removed pedals come back here
      spares: [{
        name: 'Reverb',
        model: 'BQ-RV6',
        color: '#1f7a8c',
        on: true,
        controls: [
          { name: 'mix', label: 'Mix', value: 4 },
          { name: 'tone', label: 'Tone', value: 6 },
          { name: 'decay', label: 'Decay', value: 5 }
        ]
      }]
    }
  },
  methods: {
    // the board says where the pedal goes: it moves from the spares onto the board
    onInsert ($event) {
      this.spares = this.spares.filter(pedal => pedal !== $event.data)
      this.pedals.splice($event.index, 0, $event.data)
      this.last = `${$event.data.name} added`
    },
    onRemove ($event) {
      const [pedal] = this.pedals.splice($event.index, 1)
      this.spares.push(pedal)
      this.last = `${pedal.name} removed`
    }
  }
}
</script>
```
