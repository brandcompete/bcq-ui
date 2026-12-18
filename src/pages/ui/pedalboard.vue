<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-container :class="['stomp-box-demo-dropdowns', 'stomp-box-demo-dropdowns-4', 'px-1', 'pb-2']">
            <bc-dropdown :icon="$icons.color" v-model:value="config.surface" label="surface" :items="surfaceItems" :visible-items="surfaceItems.length" />
            <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            <bc-dropdown :icon="$icons.animation" v-model:value="config.direction" label="direction" :items="mapToDropdownArray(config.directions)" :visible-items="config.directions.length" />
            <bc-dropdown :icon="$icons.size" v-model:value="config.emptySlots" label="empty-slots" :items="mapToDropdownArray(emptySlotCounts)" :visible-items="9" />
          </bc-container>
          <bc-container :class="['px-1', 'pb-1', 'text-center']">
            <bc-checkbox v-model:checked="config.reorderable" label="reorderable" :block="false" />
            <bc-checkbox v-model:checked="config.removable" label="removable" :block="false" />
            <bc-checkbox v-model:checked="config.signalFlow" label="signal-flow" :block="false" />
            <bc-checkbox v-model:checked="config.cables" label="cables" :block="false" />
            <bc-checkbox v-model:checked="config.endCables" label="end-cables" :block="false" />
            <bc-checkbox v-model:checked="config.ticks" label="ticks" :block="false" />
            <bc-checkbox v-model:checked="config.battleWorn" label="battle-worn" :block="false" />
            <bc-checkbox v-model:checked="config.inputJack" label="input-jack" :block="false" />
            <bc-checkbox v-model:checked="config.outputJack" label="output-jack" :block="false" />
            <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
          </bc-container>
        </toolbar>
        <!-- spare pedals: dragged onto the board (into an empty slot or between two pedals), or clicked; removed pedals
             come back here -->
        <bc-container :class="['stomp-box-demo-palette', 'px-3', 'pt-4']">
          <span :class="['text-sm', 'opacity-70', 'select-none']" v-text="spares.length ? (selectedSlot ? `spare pedals, drag onto the board or click for slot ${selectedSlot}:` : 'spare pedals, drag onto the board or click (select an empty slot first):') : 'no spare pedals: removed pedals come back here'" />
          <button
            v-for="spare in spares"
            :key="spare.name"
            type="button"
            :class="['stomp-box-demo-spare']"
            :style="{ '--stomp-box-demo-spare': spare.color }"
            @pointerdown="$refs.board.startInsert($event, spare)"
            @click="$refs.board.insertPedal(spare)">
            {{ spare.name }}
          </button>
          <bc-btn :icon-left="$icons.delete" size="sm" variant="outline" color="danger" :disabled="!pedals.length" @click="$refs.board.removeAll()">remove all pedals</bc-btn>
        </bc-container>
        <bc-container :class="['stomp-box-demo-board', 'py-4']">
          <bc-pedalboard
            ref="board"
            :size="config.size[0]"
            :direction="config.direction[0]"
            :cables="config.cables"
            :end-cables="config.endCables"
            :surface="surface"
            :reorderable="config.reorderable"
            :removable="config.removable"
            selectable-slots
            v-model:selected-slot="selectedSlot"
            v-model:gaps="gaps"
            :signal-flow="config.signalFlow"
            :empty-slots="config.emptySlots[0]"
            :columns="4"
            @update:empty-slots="config.emptySlots = [$event]"
            @reorder="onReorder"
            @remove="onRemove"
            @clear="onClear"
            @insert="onInsert"
            @change="onChange"
            @input-click="log('@input-click', 'bc-pedalboard', true)"
            @output-click="log('@output-click', 'bc-pedalboard', true)">
            <bc-stomp-box
              v-for="pedal in pedals"
              :key="pedal.name"
              v-model:on="pedal.on"
              v-model:controls="pedal.controls"
              v-model:expression="pedal.expression"
              v-model:tempo="pedal.tempo"
              :tap-tempo="pedal.tapTempo"
              :type="pedal.type"
              :note="pedal.note"
              :cents="pedal.cents"
              :name="pedal.name"
              :model="pedal.model"
              :color="pedal.color"
              :battle-worn="config.battleWorn"
              :ticks="config.ticks"
              :input-jack="config.inputJack"
              :output-jack="config.outputJack"
              :disabled="config.disabled"
              @update:on="onUpdateOn(pedal, $event)"
              @control-change="onControlChange"
              @expression-change="onExpressionChange($event)" />
            <template #empty="{ insert }">
              <span :class="['text-sm', 'opacity-70', 'select-none']">empty slot</span>
              <bc-btn :icon-left="$icons.add" size="sm" variant="outline" :disabled="!spares.length" @click="insert(spares[0])">add pedal</bc-btn>
            </template>
          </bc-pedalboard>
        </bc-container>
        <bc-container :class="['stomp-box-demo-values', 'pb-3', 'px-3']">
          <code-chunk v-for="pedal in pedals" :key="pedal.name">{{ pedalSummary(pedal) }}</code-chunk>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          the guitar goes into the first pedal and the signal runs through every unit to the last one; <code>direction="rtl"</code> lays the chain out as a real board seen from above, the signal running from right to left; with <code>reorderable</code>, drag a pedal by its enclosure or press Alt + the arrow keys on its footswitch; tap the delay's tap switch to set its tempo; the amp (<code>type="amp"</code>) opens its controls in a dialog, the cabinet (<code>type="cabinet"</code>) has a speaker grille and an IR loader's controls
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-container :class="['stomp-box-demo-dropdowns', 'stomp-box-demo-dropdowns-3', 'px-1', 'pb-2']">
            <bc-container v-for="picker in colorPickers" :key="picker.key" :class="['text-left']">
              <bc-text-field-label :text="picker.label" />
              <bc-color-picker v-model:value="config[picker.key]" label :formats="['hex']" :allow-format-change="false" :alpha="false" block />
            </bc-container>
          </bc-container>
        </toolbar>
        <bc-container :class="['stomp-box-demo-board', 'p-3']">
          <bc-pedalboard :size="config.size[0]" :columns="3" :cable-color="config.cableColor">
            <bc-stomp-box
              v-model:on="pitch.on"
              v-model:expression="pitch.expression"
              v-model:controls="pitch.controls"
              type="expression"
              name="Pitch"
              model="BQ-PS9"
              :color="config.color"
              :led-color="config.ledColor"
              @expression-change="onExpressionChange($event)" />
            <bc-stomp-box
              v-model:on="tremolo.on"
              v-model:controls="tremolo.controls"
              v-model:tempo="tremolo.tempo"
              tap-tempo
              name="Tremolo"
              model="BQ-TR4"
              :color="config.color"
              :led-color="config.ledColor" />
            <bc-stomp-box
              v-model:on="boost.on"
              v-model:controls="boost.controls"
              footswitch="momentary"
              name="Boost"
              model="BQ-BS1"
              :color="config.color"
              :led-color="config.ledColor"
              @hold="onHold" />
            <bc-stomp-box
              v-model:on="gate.on"
              v-model:controls="gate.controls"
              name="Gate"
              model="BQ-NG3"
              :color="config.color"
              :led-color="config.ledColor" />
            <bc-stomp-box
              v-for="unit in [amp, cabinet]"
              :key="unit.name"
              v-model:on="unit.on"
              v-model:controls="unit.controls"
              :type="unit.type"
              :name="unit.name"
              :model="unit.model"
              :color="config.color"
              :led-color="config.ledColor"
              @control-change="onControlChange" />
          </bc-pedalboard>
        </bc-container>
        <bc-container :class="['stomp-box-demo-values', 'pb-3', 'px-3']">
          <code-chunk>{{ pedalSummary({ name: 'Pitch', ...pitch }) }}</code-chunk>
          <code-chunk>{{ pedalSummary({ name: 'Tremolo', ...tremolo }) }}</code-chunk>
          <code-chunk>{{ pedalSummary({ name: 'Boost', ...boost }) }}</code-chunk>
          <code-chunk>{{ pedalSummary({ name: 'Gate', ...gate }) }}</code-chunk>
          <code-chunk>{{ pedalSummary(amp) }}</code-chunk>
          <code-chunk>{{ pedalSummary(cabinet) }}</code-chunk>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          <code>color</code> and <code>led-color</code> take any CSS color (the lettering turns dark or white for contrast); a library color name such as <code>success</code> follows the theme, with its own lettering color; expression pedals (<code>type="expression"</code>): drag the treadle up and down, or use the arrow keys or the wheel; the tremolo's LED blinks at its <code>tempo</code>; the boost is <code>footswitch="momentary"</code>: on only while held
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcPedalboard',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the second demo's color pickers: config keys and the props they set
      colorPickers: [
        { key: 'color', label: 'color' },
        { key: 'ledColor', label: 'led-color' },
        { key: 'cableColor', label: 'cable-color' }
      ],
      // own copies: the pedals' v-models change them
      pedals: JSON.parse(JSON.stringify(this.$lang.stompBoxes)),
      // the empty slot a click on a spare pedal fills
      selectedSlot: null,
      // empty places among the pedals, by slot number: two before the first pedal (empty-slots counts them, plus two
      // at the end)
      gaps: [1, 2],
      // the palette: a pedal put on the board leaves it, a removed one comes back (as it was); the empty slots' add
      // button takes the first
      spares: [
        { name: 'Fuzz', model: 'BQ-FZ1', color: '#8a5a2b', on: true, controls: [{ name: 'volume', label: 'Volume', value: 6 }, { name: 'fuzz', label: 'Fuzz', value: 9 }] },
        { name: 'Octaver', model: 'BQ-OC2', color: '#ececec', on: false, controls: [{ name: 'direct', label: 'Direct', value: 6 }, { name: 'sub', label: 'Sub', value: 5 }, { name: 'up', label: 'Up', value: 3 }] },
        { name: 'Looper', model: 'BQ-LP1', color: '#3a3f47', on: false, controls: [{ name: 'level', label: 'Level', value: 7 }] },
        { name: 'Stereo Doubler', model: 'BQ-SD2', color: '#7b61ff', on: true, controls: [{ name: 'mix', label: 'Mix', value: 5 }, { name: 'delay', label: 'Delay', value: 3 }, { name: 'width', label: 'Width', value: 8 }] },
        { name: 'Rotary', model: 'BQ-RT1', color: '#b5651d', on: true, controls: [{ name: 'speed', label: 'Speed', type: 'toggle', options: ['slow', 'fast'], value: 'slow' }, { name: 'drive', label: 'Drive', value: 4 }, { name: 'balance', label: 'Balance', value: 5 }] }
      ],
      pitch: {
        on: true,
        expression: 50,
        controls: [
          { name: 'mix', label: 'Mix', value: 7 },
          { name: 'interval', label: 'Interval', min: -12, max: 12, step: 1, value: 12 }
        ]
      },
      tremolo: {
        on: true,
        tempo: 120,
        controls: [
          { name: 'depth', label: 'Depth', value: 6 },
          { name: 'wave', label: 'Wave', type: 'selector', options: ['sine', 'square', 'ramp'], value: 'sine' },
          { name: 'shape', label: 'Shape', type: 'toggle', options: ['soft', 'mid', 'hard'], value: 'mid' }
        ]
      },
      boost: {
        on: false,
        controls: [
          { name: 'gain', label: 'Gain', value: 7 }
        ]
      },
      gate: {
        on: true,
        controls: [
          { name: 'threshold', label: 'Thresh', value: 4 },
          { name: 'decay', label: 'Decay', value: 3 }
        ]
      },
      // copies of the main demo's amp and cabinet
      amp: JSON.parse(JSON.stringify(this.$lang.stompBoxes.find(unit => unit.type === 'amp'))),
      cabinet: JSON.parse(JSON.stringify(this.$lang.stompBoxes.find(unit => unit.type === 'cabinet')))
    }
  },
  computed: {
    // the surfaces, none first: the dropdown keys its items by value, so "none" stands for null
    surfaceItems () {
      return this.config.surfaces.map(value => ({ value, label: value === 'none' ? 'null (none)' : value }))
    },
    surface () {
      return this.config.surface[0] === 'none' ? null : this.config.surface[0]
    },
    // the empty-slots dropdown's choices: 0 to 8, or up to the count the board reached (removing pedals adds slots)
    emptySlotCounts () {
      return Array.from({ length: Math.max(this.config.emptySlotCounts.length, this.config.emptySlots[0] + 1) }, (_, count) => count)
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateOn (pedal, $event) {
      this.log('@update:on', `bc-stomp-box (${pedal.name})`, $event)
    },
    // the events carry the pedal they come from
    onControlChange ($event) {
      this.log('@control-change', `bc-stomp-box (${$event.pedal.name})`, $event)
    },
    onExpressionChange ($event) {
      this.log('@expression-change', `bc-stomp-box (${$event.pedal.name})`, $event)
    },
    // the chain only says where a pedal went: the page moves it in its own array
    onReorder ($event) {
      this.pedals = $event.order.map(index => this.pedals[index])
      this.log('@reorder', 'bc-pedalboard', $event)
    },
    // the chain says where: the spare moves from the palette onto the board
    onInsert ($event) {
      const spare = $event.data
      this.spares = this.spares.filter(item => item !== spare)
      this.pedals.splice($event.index, 0, spare)
      this.log('@insert', 'bc-pedalboard', { index: $event.index, data: spare.name })
    },
    // a removed pedal goes back to the palette, with its settings
    onRemove ($event) {
      const [pedal] = this.pedals.splice($event.index, 1)
      this.spares.push(pedal)
      this.log('@remove', 'bc-pedalboard', $event)
    },
    // removeAll(): every pedal goes back to the palette
    onClear ($event) {
      this.spares.push(...this.pedals)
      this.pedals = []
      this.log('@clear', 'bc-pedalboard', $event)
    },
    // the chain's change event repeats every pedal event; the live ones (every knob step) aren't logged
    onChange ($event) {
      if (!['control-input', 'expression'].includes($event.type)) {
        this.log('@change', 'bc-pedalboard', $event)
      }
    },
    onHold ($event) {
      this.log('@hold', `bc-stomp-box (${$event.pedal.name})`, $event)
    },
    pedalSummary (pedal) {
      const parts = [pedal.on ? 'on' : 'off']
      if (pedal.expression !== undefined) {
        parts.push(`expression ${pedal.expression}`)
      }
      if (pedal.tempo !== undefined) {
        parts.push(`tempo ${pedal.tempo}`)
      }
      (pedal.controls || []).forEach(control => parts.push(`${control.name} ${control.value}`))
      return `${pedal.name.toLowerCase()}: ${parts.join(', ')}`
    }
  }
}
</script>
<style>
.stomp-box-demo-board
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;
  gap: 28px;
}

.stomp-box-demo-palette
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
}

/* a spare pedal: a chip with its color; drags must not scroll the page */
.stomp-box-demo-spare
{
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: 999px;
  font: inherit;
  font-size: 0.875rem;
  color: inherit;
  background: color-mix(in srgb, currentColor 6%, transparent);
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.stomp-box-demo-spare::before
{
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--stomp-box-demo-spare);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
}

.stomp-box-demo-spare:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.stomp-box-demo-values
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stomp-box-demo-dropdowns
{
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.stomp-box-demo-dropdowns.stomp-box-demo-dropdowns-3
{
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.stomp-box-demo-dropdowns.stomp-box-demo-dropdowns-4
{
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

@media (max-width: 992px)
{
  .stomp-box-demo-dropdowns.stomp-box-demo-dropdowns-4
  {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px)
{
  .stomp-box-demo-dropdowns,
  .stomp-box-demo-dropdowns.stomp-box-demo-dropdowns-3,
  .stomp-box-demo-dropdowns.stomp-box-demo-dropdowns-4
  {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
