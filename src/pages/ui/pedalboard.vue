<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.surface" label="surface" :items="surfaceItems" :visible-items="surfaceItems.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.animation" v-model:value="config.direction" label="direction" :items="mapToDropdownArray(config.directions)" :visible-items="config.directions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.emptySlots" label="empty-slots" :items="mapToDropdownArray(emptySlotCounts)" :visible-items="9" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.reorderable" label="reorderable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.removable" label="removable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.signalFlow" label="signal-flow" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.unpluggable" label="unpluggable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.cables" label="cables" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.endCables" label="end-cables" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.ticks" label="ticks" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.ledTicks" label="led-ticks" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.battleWorn" label="battle-worn" :block="false" :disabled="config.modern" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.inputJack" label="input-jack" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.outputJack" label="output-jack" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.modern" label="modern" :block="false" />
            </bc-grid-col>
          </bc-grid>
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
          <bc-btn :icon-left="$icons.maximize" size="sm" variant="outline" @click="openBoardDialog">open in a dialog</bc-btn>
        </bc-container>
        <bc-container :class="['stomp-box-demo-board', 'py-4']">
          <!-- the same board (its state, the page's settings) moves into the dialog while it is open; the target exists
               only once the dialog is rendered, so the teleport waits for it (boardInDialog). Vue looks the target up
               again only when "to" changes, so every opening has a target id of its own (boardDialogCount) -->
          <teleport :to="`#stomp-box-demo-dialog-board-${boardDialogCount}`" :disabled="!boardInDialog">
          <bc-pedalboard
            ref="board"
            :modern="config.modern"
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
            v-model:unplugged="unplugged"
            :unpluggable="config.unpluggable"
            :signal-flow="config.signalFlow"
            :empty-slots="config.emptySlots[0]"
            :columns="boardInDialog ? null : 4"
            @update:empty-slots="config.emptySlots = [$event]"
            @reorder="onReorder"
            @remove="onRemove"
            @clear="onClear"
            @insert="onInsert"
            @change="onChange"
            @input-click="log('@input-click', 'bc-pedalboard', true)"
            @output-click="log('@output-click', 'bc-pedalboard', true)"
            @contextmenu="onBoardContextMenu">
            <bc-stomp-box
              v-for="pedal in pedals"
              :key="pedal.name"
              :ref="element => setPedalRef(pedal.name, element)"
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
              :led-ticks="config.ledTicks"
              :input-jack="config.inputJack"
              :output-jack="config.outputJack"
              :disabled="config.disabled"
              @update:on="onUpdateOn(pedal, $event)"
              @control-change="onControlChange"
              @expression-change="onExpressionChange($event)" />
            <!-- a right click anywhere on the slot (or the button) opens a bc-context-menu of the spare pedals; the
                 slot's number comes from data-stomp-box-demo-slot, the board doesn't pass it to its own events -->
            <template #empty="{ number }">
              <span :data-stomp-box-demo-slot="number" :class="['text-sm', 'opacity-70', 'select-none', 'text-center', 'px-2', 'mb-4']">+ add pedal or right-click</span>
              <bc-btn :icon-left="$icons.add" size="sm" variant="outline" :disabled="!spares.length" @click="showSpareMenu($event, number)">add pedal</bc-btn>
            </template>
          </bc-pedalboard>
          </teleport>
        </bc-container>
        <bc-dialog-box :visible="boardDialog" title="bc-pedalboard" min-width="99%" max-width="99%" :persistent="false" :content-padding="['p-4']" @update:visible="closeBoardDialog">
          <bc-container :id="`stomp-box-demo-dialog-board-${boardDialogCount}`" />
        </bc-dialog-box>
        <bc-container :class="['stomp-box-demo-values', 'pb-3', 'px-3']">
          <code-chunk>unplugged: {{ unplugged.length ? unplugged.join(', ') : '-' }}</code-chunk>
          <code-chunk v-for="pedal in pedals" :key="pedal.name">{{ pedalSummary(pedal) }}</code-chunk>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          the guitar goes into the first pedal and the signal runs through every unit to the last one; <code>direction="rtl"</code> lays the chain out as a real board seen from above, the signal running from right to left; with <code>reorderable</code>, drag a pedal by its enclosure or press Alt + the arrow keys on its footswitch; with <code>unpluggable</code>, click a cable (or Tab to the cables, arrows, Space) to pull it out of the jack it goes into: no signal gets past it, so the units after it are disabled (<code>v-model:unplugged</code>); tap the delay's tap switch to set its tempo; the amp (<code>type="amp"</code>) opens its controls in a dialog, the cabinet (<code>type="cabinet"</code>) has a speaker grille and an IR loader's controls; right-click an empty slot for a menu of the spare pedals, a pedal to edit or remove it (<code>openDialog()</code>, <code>remove()</code>)
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <!-- signal splitting: a bc-pedalboard-split sends the signal through two paths and mixes them again; splits nest -->
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.splitSize" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.animation" v-model:value="config.splitDirection" label="direction" :items="mapToDropdownArray(config.directions)" :visible-items="config.directions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.splitEmptySlots" label="empty-slots" :items="mapToDropdownArray(splitEmptySlotCounts)" :visible-items="9" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitReorderable" label="reorderable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitRemovable" label="removable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitSignalFlow" label="signal-flow" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitUnpluggable" label="unpluggable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.splitDisabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- spare units, a split among them: dragged onto the board (into an empty slot, the chain or a path), or
             clicked (into the selected or first empty slot); removed units come back here -->
        <bc-container :class="['stomp-box-demo-palette', 'px-3', 'pt-4']">
          <span :class="['text-sm', 'opacity-70', 'select-none']" v-text="splitSpares.length ? 'spare units, drag onto the board (into a path too) or click:' : 'no spare units: removed ones come back here'" />
          <button
            v-for="spare in splitSpares"
            :key="spare.name"
            type="button"
            :class="['stomp-box-demo-spare']"
            :style="{ '--stomp-box-demo-spare': spare.split ? '#3a3f47' : spare.color }"
            @pointerdown="$refs.splitBoard.startInsert($event, spare)"
            @click="$refs.splitBoard.insertPedal(spare)">
            {{ spare.label || spare.name }}
          </button>
        </bc-container>
        <bc-container :class="['stomp-box-demo-board', 'py-4']">
          <bc-pedalboard
            ref="splitBoard"
            :modern="config.modern"
            :size="config.splitSize[0]"
            :direction="config.splitDirection[0]"
            :signal-flow="config.splitSignalFlow"
            v-model:unplugged="splitUnplugged"
            :unpluggable="config.splitUnpluggable"
            :reorderable="config.splitReorderable"
            :removable="config.splitRemovable"
            :empty-slots="config.splitEmptySlots[0]"
            v-model:gaps="splitGaps"
            surface="velcro"
            @update:empty-slots="config.splitEmptySlots = [$event]"
            @reorder="onSplitReorder"
            @remove="onSplitRemove"
            @insert="onSplitInsert"
            @change="onSplitChange">
            <!-- the chain: pedals and splits; a split item holds its paths (a, b), which hold pedals and splits again, at
                 any depth (pedalboard-units renders itself for the paths) -->
            <pedalboard-units :units="splitChain" :disabled="config.splitDisabled" />
            <template #empty="{ insert }">
              <span :class="['text-sm', 'opacity-70', 'select-none']">empty slot</span>
              <bc-btn :icon-left="$icons.add" size="sm" variant="outline" :disabled="!splitSpares.length" @click="insert(splitSpares[0])">add unit</bc-btn>
            </template>
          </bc-pedalboard>
        </bc-container>
        <bc-container :class="['stomp-box-demo-values', 'pb-3', 'px-3']">
          <code-chunk>{{ describeChain(splitChain) }}</code-chunk>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          <code>&lt;bc-pedalboard-split&gt;</code> sends the signal through two paths (its <code>a</code> and <code>b</code> slots) and mixes them again; a path can hold another split, and wraps onto more lines where there is no room; its footswitches turn a path on or off (<code>v-model:mode</code>: <code>a</code>, <code>b</code> or <code>both</code>), a muted path is dimmed and no signal runs through it; the merge box's knob sets the mix (<code>v-model:mix</code>); with <code>reorderable</code>, drag a pedal or a split (by its boxes) within the chain, into a path, out of it or onto an empty slot (Alt + the arrow keys on a footswitch: up and down change the path); with <code>removable</code>, drop it on the red zone or press Delete; the events say which list (<code>[]</code> for the chain, <code>[{ split, path }]</code> steps into the paths)
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <!-- artwork: enclosures painted with images (image), psychedelic and progressive rock posters -->
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.artImages" label="image" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.artBattleWorn" label="battle-worn" :block="false" :disabled="config.modern" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.artSignalFlow" label="signal-flow" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['stomp-box-demo-board', 'py-4']">
          <bc-pedalboard :size="config.size[0]" :columns="3" :modern="config.modern" :signal-flow="config.artSignalFlow" reorderable @reorder="artPedals = $event.order.map(index => artPedals[index])">
            <bc-stomp-box
              v-for="pedal in artPedals"
              :key="pedal.name"
              v-model:on="pedal.on"
              v-model:controls="pedal.controls"
              v-model:tempo="pedal.tempo"
              :tap-tempo="pedal.tapTempo"
              :name="pedal.name"
              :model="pedal.model"
              :color="pedal.color"
              :image="config.artImages ? pedal.image : null"
              text-color="#ffffff"
              :battle-worn="config.artBattleWorn" />
          </bc-pedalboard>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          <code>image</code> paints the enclosure with artwork: a URL or any CSS image (a gradient too), covering it under the enclosure's shading; <code>color</code> still shows while it loads, colors the <code>signal-flow</code> pulses and, without <code>text-color</code>, picks the lettering's color; the lettering gets a shadow to stay readable on busy artwork
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col v-for="picker in colorPickers" :key="picker.key" :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-text-field-label :text="picker.label" />
              <bc-color-picker v-model:value="config[picker.key]" label :formats="['hex']" :allow-format-change="false" :alpha="false" block />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['stomp-box-demo-board', 'p-3']">
          <bc-pedalboard :size="config.size[0]" :columns="3" :modern="config.modern" :cable-color="config.cableColor">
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
import PedalboardUnits from '../../components/pedalboard-units/index.vue'

// the bus events of the context menus' items: an empty slot's (the spare pedals) and a pedal's (edit, remove)
const SPARE_MENU_EVENT = 'stomp-box-demo:insert-spare'
const PEDAL_MENU_EVENT = 'stomp-box-demo:pedal-action'

export default {
  name: 'PageBcPedalboard',
  components: {
    PedalboardUnits
  },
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
      // the main demo's pulled cables (v-model:unplugged), by the jack they went into
      unplugged: [],
      // the main demo's board in a dialog: the dialog is open (boardDialog), the board moved into it (boardInDialog)
      boardDialog: false,
      boardInDialog: false,
      boardDialogCount: 0,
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
      // the artwork demo: pedals painted with the site's own psychedelic and prog rock artwork (public/images/pedal-art);
      // color is each image's main color, for the signal flow
      artPedals: [
        { name: 'Acid Fuzz', model: 'BQ-AF1', color: '#ff2d95', image: '/images/pedal-art/paint-spill.svg', on: true, controls: [{ name: 'volume', label: 'Volume', value: 6 }, { name: 'fuzz', label: 'Fuzz', value: 9 }, { name: 'tone', label: 'Tone', value: 4 }] },
        { name: 'Marble Phase', model: 'BQ-MP2', color: '#8338ec', image: '/images/pedal-art/marbling.svg', on: true, controls: [{ name: 'rate', label: 'Rate', value: 3 }, { name: 'depth', label: 'Depth', value: 7 }, { name: 'feedback', label: 'Feedback', value: 5 }] },
        { name: 'Spiral Trem', model: 'BQ-ST3', color: '#ff9100', image: '/images/pedal-art/poster-rings.svg', on: false, tempo: 120, controls: [{ name: 'depth', label: 'Depth', value: 6 }, { name: 'wave', label: 'Wave', type: 'selector', options: ['sine', 'square', 'ramp'], value: 'sine' }] },
        { name: 'Sun Drive', model: 'BQ-SD4', color: '#ff3d00', image: '/images/pedal-art/sunburst.svg', on: true, controls: [{ name: 'level', label: 'Level', value: 5 }, { name: 'tone', label: 'Tone', value: 6 }, { name: 'drive', label: 'Drive', value: 8 }] },
        { name: 'Cosmic Delay', model: 'BQ-CD5', color: '#7b2fbf', image: '/images/pedal-art/nebula.svg', on: true, tempo: 96, tapTempo: true, controls: [{ name: 'repeats', label: 'Repeats', value: 6 }, { name: 'mix', label: 'Mix', value: 4 }] },
        { name: 'Liquid Verb', model: 'BQ-LV6', color: '#00e5ff', image: '/images/pedal-art/liquid-light.svg', on: true, controls: [{ name: 'decay', label: 'Decay', value: 7 }, { name: 'tone', label: 'Tone', value: 5 }, { name: 'mix', label: 'Mix', value: 5 }] }
      ],
      // the split demo's chain: a compressor, a split (an overdrive and a delay; a chorus, another split with a phaser
      // and a flanger, and a reverb), the amp and cabinet; copies of the main demo's pedals. A split item holds its
      // paths, so the events' list addresses ([{ split, path }]) walk straight into them
      splitChain: [
        ...this.copyPedals(['Compressor']),
        { name: 'split-1', label: 'Wet/Dry', split: true, mode: 'both', mix: 5, a: this.copyPedals(['Overdrive', 'Delay']), b: [...this.copyPedals(['Chorus']), { name: 'split-2', label: 'Stereo', split: true, mode: 'both', mix: 5, a: this.copyPedals(['Phaser']), b: this.copyPedals(['Flanger']) }, ...this.copyPedals(['Reverb'])] },
        ...this.copyPedals(['Half-Life 50', 'Half-Life 212'])
      ],
      // the split demo's palette: a pedal, and an empty split to drag in (into a path too)
      splitSpares: [
        ...this.copyPedals(['Wah', 'Noise Gate']),
        { name: 'split-3', label: 'Blend', split: true, mode: 'both', mix: 5, a: [], b: [] }
      ],
      splitGaps: [],
      splitUnplugged: [],
      // copies of the main demo's amp and cabinet
      amp:JSON.parse(JSON.stringify(this.$lang.stompBoxes.find(unit => unit.type === 'amp'))),
      cabinet: JSON.parse(JSON.stringify(this.$lang.stompBoxes.find(unit => unit.type === 'cabinet')))
    }
  },
  computed: {
    // the split demo's empty-slots choices: 0 to 8, or up to the count the board reached
    splitEmptySlotCounts () {
      return Array.from({ length: Math.max(this.config.emptySlotCounts.length, this.config.splitEmptySlots[0] + 1) }, (_, count) => count)
    },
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
  created () {
    // the board's pedals by name (setPedalRef); not in data: filled while rendering, it mustn't trigger renders
    this.pedalRefs = {}
  },
  mounted () {
    this.init()
    this.$emitter.on(SPARE_MENU_EVENT, this.onSpareMenuItem)
    this.$emitter.on(PEDAL_MENU_EVENT, this.onPedalMenuItem)
  },
  beforeUnmount () {
    this.$emitter.off(SPARE_MENU_EVENT, this.onSpareMenuItem)
    this.$emitter.off(PEDAL_MENU_EVENT, this.onPedalMenuItem)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // the board's pedals by name, for their public methods (openDialog(), remove()); not reactive
    setPedalRef (name, element) {
      if (element) {
        this.pedalRefs[name] = element
      } else {
        delete this.pedalRefs[name]
      }
    },
    // a right click on an empty slot (on its box, its select button or its content): the spare pedals' menu; on a
    // pedal: edit and remove; elsewhere on the board the browser's own menu
    onBoardContextMenu ($event) {
      const slot = $event.target.closest?.('.bc-pedalboard-slot')
      const marker = slot?.querySelector('[data-stomp-box-demo-slot]')
      if (marker) {
        $event.preventDefault()
        this.showSpareMenu($event, parseInt(marker.dataset.stompBoxDemoSlot, 10))
        return
      }
      const pedal = this.pedals.find(item => this.pedalRefs[item.name]?.$el.contains($event.target))
      if (pedal) {
        $event.preventDefault()
        this.$emitter.emit('bc-context-menu:show', {
          $event,
          leftIcons: true,
          items: [
            { title: 'Edit', iconLeft: 'pencil-outline', disabled: !(pedal.controls || []).length && pedal.type !== 'amp', event: { name: PEDAL_MENU_EVENT, data: { action: 'edit', name: pedal.name } } },
            { title: 'Remove', iconLeft: 'delete-outline', disabled: !this.config.removable, event: { name: PEDAL_MENU_EVENT, data: { action: 'remove', name: pedal.name } } }
          ]
        })
      }
    },
    // edit opens the pedal's controls dialog, remove takes it off the board (its remove event puts it in the palette)
    onPedalMenuItem ({ item }) {
      const pedal = this.pedalRefs[item.event.data.name]
      if (pedal) {
        item.event.data.action === 'edit' ? pedal.openDialog() : pedal.remove()
      }
    },
    // the menu opens at the pointer, or under the button when it was pressed with the keyboard (no pointer position)
    showSpareMenu ($event, number) {
      let point = $event
      if (!$event.clientX && !$event.clientY && $event.currentTarget?.getBoundingClientRect) {
        const rect = $event.currentTarget.getBoundingClientRect()
        point = { clientX: rect.left, clientY: rect.bottom }
      }
      this.$emitter.emit('bc-context-menu:show', {
        $event: point,
        items: this.spares.length ? this.spares.map(spare => ({
          title: spare.name,
          subTitle: spare.model,
          event: { name: SPARE_MENU_EVENT, data: { spare, number } }
        })) : [{ title: 'No spare pedals', disabled: true, event: { name: SPARE_MENU_EVENT, data: null } }]
      })
    },
    // the chosen spare goes into the slot: the board's insert event moves it from the palette (onInsert)
    onSpareMenuItem ({ item }) {
      if (item.event.data && this.spares.includes(item.event.data.spare)) {
        this.$refs.board.insertPedal(item.event.data.spare, item.event.data.number)
      }
    },
    openBoardDialog () {
      this.boardDialogCount++
      this.boardDialog = true
      this.$nextTick(() => {
        this.boardInDialog = true
      })
    },
    // the board goes back to the page before the dialog leaves
    closeBoardDialog () {
      this.boardInDialog = false
      this.boardDialog = false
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
    // own copies of the main demo's pedals, by name
    copyPedals (names) {
      return names.map(name => JSON.parse(JSON.stringify(this.$lang.stompBoxes.find(pedal => pedal.name === name))))
    },
    // the split demo: a list of the chain from the events' address ([] the chain, each step into a split's path)
    listAt (address) {
      return address.reduce((list, step) => list[step.split][step.path], this.splitChain)
    },
    // both lists first (taking the item out can change the indexes on the way to the other one), then the move
    onSplitReorder ($event) {
      const source = this.listAt($event.fromList)
      const target = this.listAt($event.toList)
      const [unit] = source.splice($event.from, 1)
      target.splice($event.to, 0, unit)
      this.log('@reorder', 'bc-pedalboard', $event)
    },
    // a removed unit (a split with its paths) goes back to the palette
    onSplitRemove ($event) {
      const [unit] = this.listAt($event.list).splice($event.index, 1)
      this.splitSpares.push(unit)
      this.log('@remove', 'bc-pedalboard', $event)
    },
    onSplitInsert ($event) {
      const unit = $event.data
      this.splitSpares = this.splitSpares.filter(item => item !== unit)
      this.listAt($event.list).splice($event.index, 0, unit)
      this.log('@insert', 'bc-pedalboard', { index: $event.index, list: $event.list, data: unit.name })
    },
    // the chain as text: split(mode, mix: a: ... | b: ...)
    describeChain (list) {
      return list.map(unit => {
        if (unit.split) {
          return `${unit.label}(${unit.mode}, mix ${unit.mix} | a: ${this.describeChain(unit.a) || '-'} | b: ${this.describeChain(unit.b) || '-'})`
        }
        return `${unit.name.toLowerCase()}${unit.on ? '' : ' (off)'}`
      }).join(' → ')
    },
    // the split demo's pedal events: inside a split, they carry the list
    onSplitChange ($event) {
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
</style>
