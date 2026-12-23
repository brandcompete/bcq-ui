<template>
  <div
    :id="id"
    role="group"
    :aria-label="groupLabel"
    :class="componentCssClasses"
    :style="componentStyle">
    <!-- the split box: the signal comes in and goes out to both paths; a footswitch and an LED for each path -->
    <div :class="[`${baseCss}-unit`, `${baseCss}-unit-split`, 'relative', 'flex', 'flex-column', 'align-items-center', 'justify-content-center']" @pointerdown="onUnitPointerDown">
      <span
        v-for="jack in splitJacks"
        :key="jack.port"
        :class="[`${baseCss}-jack`, `${baseCss}-jack-${jack.side}`, isPlugTarget(jack.port) ? `${baseCss}-jack-unpluggable` : null]"
        :style="{ top: jack.top }"
        :title="jackTitle(jack.port)"
        aria-hidden="true"
        @pointerdown="isPlugTarget(jack.port) ? $event.stopPropagation() : null"
        @click="togglePlug(jack.port)"
        @pointerenter="showPlugTip(jack.port, $event)"
        @pointerleave="hidePlugTip">
        <span v-if="isPlugged(jack.port)" :ref="element => setPlug(jack.port, element)" :class="[`${baseCss}-plug`, isPulled(jack.port) ? `${baseCss}-plug-pulled` : null]" />
      </span>
      <span :class="[`${baseCss}-name`, 'select-none']" aria-hidden="true" v-text="splitTitle" />
      <div :class="[`${baseCss}-switches`, 'flex']">
        <div v-for="path in PATHS" :key="path" :class="[`${baseCss}-channel`, 'flex', 'flex-column', 'align-items-center']">
          <span :class="[`${baseCss}-led`, isActive(path) ? `${baseCss}-led-on` : null]" aria-hidden="true" />
          <button
            type="button"
            :aria-pressed="isActive(path) ? 'true' : 'false'"
            :aria-label="pathLabel(path)"
            :title="pathLabel(path)"
            :disabled="currentDisabled"
            :aria-keyshortcuts="chain ? chain.pedalShortcuts : null"
            :class="[`${baseCss}-switch`, isActive(path) ? `${baseCss}-switch-on` : null]"
            @click="togglePath(path)"
            @keydown="moveByKey">
            <span :class="[`${baseCss}-switch-cap`]" aria-hidden="true" />
          </button>
          <span :class="[`${baseCss}-switch-label`, 'select-none']" aria-hidden="true" v-text="path.toUpperCase()" />
        </div>
      </div>
    </div>
    <!-- the two paths, one row each, the pedals of the a and b slots in signal order; a muted path is dimmed -->
    <div :class="[`${baseCss}-paths`, 'flex', 'flex-column']">
      <div
        v-for="path in PATHS"
        :key="path"
        role="group"
        :aria-label="pathLabel(path)"
        :data-bc-split="id"
        :data-bc-path="path"
        :class="[`${baseCss}-path`, `${baseCss}-path-${path}`, isActive(path) ? null : `${baseCss}-path-off`, 'flex', 'align-items-center']">
        <slot :name="path" />
      </div>
    </div>
    <!-- the merge box: both paths come back in, mixed by the mix knob, and go on to the rest of the chain -->
    <div :class="[`${baseCss}-unit`, `${baseCss}-unit-merge`, 'relative', 'flex', 'flex-column', 'align-items-center', 'justify-content-center']" @pointerdown="onUnitPointerDown">
      <span
        v-for="jack in mergeJacks"
        :key="jack.port"
        :class="[`${baseCss}-jack`, `${baseCss}-jack-${jack.side}`, isPlugTarget(jack.port) ? `${baseCss}-jack-unpluggable` : null]"
        :style="{ top: jack.top }"
        :title="jackTitle(jack.port)"
        aria-hidden="true"
        @pointerdown="isPlugTarget(jack.port) ? $event.stopPropagation() : null"
        @click="togglePlug(jack.port)"
        @pointerenter="showPlugTip(jack.port, $event)"
        @pointerleave="hidePlugTip">
        <span v-if="isPlugged(jack.port)" :ref="element => setPlug(jack.port, element)" :class="[`${baseCss}-plug`, isPulled(jack.port) ? `${baseCss}-plug-pulled` : null]" />
      </span>
      <span :class="[`${baseCss}-name`, 'select-none']" aria-hidden="true" v-text="currentLabels.merge" />
      <bc-knob
        appearance="cap"
        size="xs"
        :min="0"
        :max="10"
        :step="0.1"
        :thickness="isModern ? 3 : 2"
        :cap-arc="isModern"
        :cap-color="isModern ? '#24272d' : null"
        :cap-pointer-color="isModern ? 'var(--bc-pedalboard-split-accent)' : null"
        labels-uppercase
        :label="currentLabels.mix"
        :value="currentMix"
        :disabled="currentDisabled"
        @update:value="setMix" />
      <span :class="[`${baseCss}-mix-ends`, 'flex', 'justify-content-between', 'select-none']" aria-hidden="true">
        <span>A</span>
        <span>B</span>
      </span>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcKnob from '../knob/knob.vue'

const DEFAULT_LABELS = {
  split: 'A/B/Y',
  merge: 'Mix',
  mix: 'Mix',
  group: 'Parallel paths',
  path: 'Path {path}'
}

const PATHS = ['a', 'b']

// where the jacks sit on the boxes' sides, from the top
const SEND_TOPS = {
  a: '28%',
  b: '72%'
}

export default {
  name: 'BcPedalboardSplit',
  components: {
    BcKnob
  },
  mixins: [
    methods
  ],
  // the surrounding bc-pedalboard draws the cables to the paths and back
  inject: {
    chain: {
      from: 'bcPedalboard',
      default: null
    }
  },
  data () {
    return {
      id: `bc-pedalboard-split-${this.uuid()}`,
      baseCss: this.componentBaseCss('pedalboard-split'),
      PATHS,
      currentMode: this.mode,
      currentMix: this.mix
    }
  },
  emits: [
    'update:mix',
    'update:mode'
  ],
  watch: {
    mix () {
      this.currentMix = this.mix
    },
    mode () {
      this.currentMode = this.mode
    },
    // the board redraws the cables (a muted path has no signal)
    currentMode () {
      this.chain?.scheduleMeasure()
    },
    currentMix () {
      this.chain?.scheduleMeasure()
    }
  },
  computed: {
    // no signal gets here (a cable before it is unplugged on the board): its switches and knob are disabled, but it
    // can still be moved
    silent () {
      return !!this.chain?.isSilent && this.chain.isSilent(this.id)
    },
    currentDisabled () {
      return this.disabled || this.silent
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    groupLabel () {
      return this.name || this.currentLabels.group
    },
    splitTitle () {
      return this.name || this.currentLabels.split
    },
    currentDirection () {
      return this.chain?.direction || 'ltr'
    },
    // the side the signal comes in on, and the one it goes out on
    sides () {
      return this.currentDirection === 'rtl'
        ? { input: 'right', output: 'left' }
        : { input: 'left', output: 'right' }
    },
    splitJacks () {
      return [
        { port: 'input', side: this.sides.input, top: '50%' },
        ...PATHS.map(path => ({ port: `send-${path}`, side: this.sides.output, top: SEND_TOPS[path] }))
      ]
    },
    mergeJacks () {
      return [
        ...PATHS.map(path => ({ port: `return-${path}`, side: this.sides.input, top: SEND_TOPS[path] })),
        { port: 'output', side: this.sides.output, top: '50%' }
      ]
    },
    componentStyle () {
      return {
        '--bc-pedalboard-split-color': this.color,
        '--bc-pedalboard-split-text': this.textColor,
        '--bc-pedalboard-split-led': this.ledColor
      }
    },
    // the board's modern look
    isModern () {
      return !!this.chain?.modern
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.currentDirection === 'rtl' ? 'rtl' : 'ltr'}`,
        this.silent && !this.disabled ? `${baseCss}-silent` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        this.isModern ? `${baseCss}-modern` : null,
        'relative',
        'flex',
        'align-items-center'
      ]
    }
  },
  props: {
    color: {
      type: String,
      default: '#3a3f47'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    ledColor: {
      type: String,
      default: '#3ddc84'
    },
    mix: {
      type: Number,
      default: 5
    },
    mode: {
      type: String,
      default: 'both',
      validator: value => {
        return [
          'a',
          'b',
          'both'
        ].includes(value)
      }
    },
    model: {
      type: String
    },
    name: {
      type: String
    },
    textColor: {
      type: String,
      default: '#f2f2f2'
    }
  },
  created () {
    // not reactive: the plug elements by port, for the board's cables
    this.plugs = {}
  },
  mounted () {
    if (this.chain) {
      this.registration = {
        id: this.id,
        split: true,
        element: () => this.$el,
        // every port of the two boxes has its jack
        jacks: () => ({ input: true, output: true, 'send-a': true, 'send-b': true, 'return-a': true, 'return-b': true }),
        plug: port => this.plugs[port] || null,
        // +1 when the jack is on the right side, -1 on the left: the side its cable leaves to
        outward: port => this.jackSide(port) === 'right' ? 1 : -1,
        isActive: path => this.isActive(path),
        info: () => ({ name: this.name, model: this.model }),
        focusSwitch: () => this.$el.querySelector(`.${this.baseCss}-switch`)?.focus()
      }
      this.chain.registerSplit(this.registration)
    } else {
      console.warn('[bcq-ui] <bc-pedalboard-split> must be placed inside a <bc-pedalboard>')
    }
  },
  beforeUnmount () {
    if (this.chain && this.registration) {
      this.chain.unregisterSplit(this.registration)
    }
  },
  methods: {
    // unpluggable: a click on the plug in a jack a cable goes into (or on the empty jack) pulls it or plugs it in; such
    // a jack doesn't start a drag of the split
    isPlugTarget (port) {
      return !!this.chain?.isPlugTarget && this.chain.isPlugTarget(this.id, port)
    },
    togglePlug (port) {
      if (this.isPlugTarget(port)) {
        this.chain.togglePlug(this.id, port)
      }
    },
    // what a click on the jack does: the app's tooltip, else the native title
    jackTitle (port) {
      return this.chain?.nativeTips && this.chain.plugTip ? this.chain.plugTip(this.id, port) : null
    },
    showPlugTip (port, $event) {
      if (this.isPlugTarget(port)) {
        this.chain.showPlugTip(this.id, port, $event.currentTarget)
      }
    },
    hidePlugTip () {
      this.chain?.hideTip?.()
    },
    isPulled (port) {
      return !!this.chain?.isPulled && this.chain.isPulled(this.id, port)
    },
    isPlugged (port) {
      return !!this.chain && this.chain.isPlugged(this.id, port)
    },
    setPlug (port, element) {
      this.plugs[port] = element
    },
    jackSide (port) {
      return [...this.splitJacks, ...this.mergeJacks].find(jack => jack.port === port)?.side
    },
    isActive (path) {
      return this.currentMode === 'both' || this.currentMode === path
    },
    pathLabel (path) {
      return this.currentLabels.path.replace('{path}', path.toUpperCase())
    },
    // a footswitch turns its path on or off; turning off the only one that is on switches to the other one
    togglePath (path) {
      const other = path === 'a' ? 'b' : 'a'
      let next = this.currentMode
      if (this.currentMode === 'both') {
        next = other
      } else if (this.currentMode === path) {
        next = other
      } else {
        next = 'both'
      }
      this.currentMode = next
      this.$emit('update:mode', next)
    },
    // as on a pedal's footswitch: Delete takes the split off a removable board, Alt + the arrows move it in a
    // reorderable one (left and right as seen; up and down to the other path of a split it is in)
    moveByKey ($event) {
      if (!this.chain || !this.registration) {
        return
      }
      if (this.chain.removable && ['Delete', 'Backspace'].includes($event.key)) {
        $event.preventDefault()
        this.chain.removePedal(this.registration)
        return
      }
      if (!this.chain.reorderable || !$event.altKey) {
        return
      }
      if (['ArrowUp', 'ArrowDown'].includes($event.key)) {
        if (this.chain.movePedalToOtherPath(this.registration)) {
          $event.preventDefault()
        }
        return
      }
      if (['ArrowLeft', 'ArrowRight'].includes($event.key)) {
        $event.preventDefault()
        this.chain.movePedal(this.registration, ($event.key === 'ArrowRight' ? 1 : -1) * (this.currentDirection === 'rtl' ? -1 : 1))
      }
    },
    // in a reorderable board the split is dragged by its boxes (not by the footswitches or the knob)
    onUnitPointerDown ($event) {
      if (!this.chain?.reorderable || this.disabled || !this.registration) {
        return
      }
      if ($event.target.closest('button, input, label, [role="slider"]')) {
        return
      }
      this.chain.startReorder(this.registration, $event)
    },
    setMix (value) {
      this.currentMix = value
      this.$emit('update:mix', value)
    }
  }
}
</script>
<style>
/* the split box, the two paths and the merge box in one row; the boxes centered between the paths. As wide as its
   paths on one line, narrower where there is no room (the paths wrap), but never narrower than its boxes and its widest
   unit (the board scales down instead) */
.bc-pedalboard-split
{
  flex: 0 1 auto;
  max-width: 100%;
  gap: 3.5em;
}

.bc-pedalboard-split.bc-pedalboard-split-rtl,
.bc-pedalboard-split.bc-pedalboard-split-rtl .bc-pedalboard-split-path
{
  flex-direction: row-reverse;
}

/* each path a wrapping row (its lines as far apart as the board's rows), at least as high as a pedal, even an empty
   one (its cable runs straight through) */
.bc-pedalboard-split .bc-pedalboard-split-paths
{
  flex: 1 1 auto;
}

.bc-pedalboard-split .bc-pedalboard-split-path
{
  box-sizing: content-box;
  flex-wrap: wrap;
  align-content: center;
  gap: 2em 3.5em;
  min-width: 6em;
  min-height: 22.75em;
  padding: 1em 0;
  transition: opacity 0.2s, filter 0.2s;
}

.bc-pedalboard-split .bc-pedalboard-split-path.bc-pedalboard-split-path-off
{
  opacity: 0.5;
  filter: grayscale(0.5);
}

/* a reorderable board: the split is dragged by its boxes */
.bc-pedalboard-reorderable .bc-pedalboard-split .bc-pedalboard-split-unit
{
  cursor: grab;
}

/* the two boxes: small metal enclosures */
.bc-pedalboard-split .bc-pedalboard-split-unit
{
  flex: none;
  gap: 0.6em;
  width: 8em;
  height: 13em;
  margin: 0 1.0625em;
  border-radius: 0.6em;
  color: var(--bc-pedalboard-split-text);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0) 25%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.25)),
    var(--bc-pedalboard-split-color);
  box-shadow: inset 0 0 0 0.0625em rgba(0, 0, 0, 0.25), inset 0 0.125em 0 rgba(255, 255, 255, 0.35), 0 0.625em 1.375em rgba(0, 0, 0, 0.35), 0 0.125em 0.25em rgba(0, 0, 0, 0.3);
}

.bc-pedalboard-split .bc-pedalboard-split-name
{
  font-size: 0.95em;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  line-height: 1;
}

.bc-pedalboard-split .bc-pedalboard-split-switches
{
  gap: 0.9em;
}

.bc-pedalboard-split .bc-pedalboard-split-channel
{
  gap: 0.45em;
}

.bc-pedalboard-split .bc-pedalboard-split-led
{
  width: 0.55em;
  height: 0.55em;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-pedalboard-split-led), black 45%), color-mix(in srgb, var(--bc-pedalboard-split-led), black 80%) 70%);
  box-shadow: 0 0 0 0.11em rgba(0, 0, 0, 0.35);
  transition: background 0.15s, box-shadow 0.15s;
}

.bc-pedalboard-split .bc-pedalboard-split-led.bc-pedalboard-split-led-on
{
  background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-pedalboard-split-led), white 75%), var(--bc-pedalboard-split-led) 40%, color-mix(in srgb, var(--bc-pedalboard-split-led), black 40%) 80%);
  box-shadow: 0 0 0 0.11em rgba(0, 0, 0, 0.35), 0 0 0.55em 0.15em color-mix(in srgb, var(--bc-pedalboard-split-led) 75%, transparent);
}

/* a small chrome footswitch, pressed in while its path is on */
.bc-pedalboard-split .bc-pedalboard-split-switch
{
  position: relative;
  width: 2.5em;
  height: 2.5em;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 0, 0, 0.55) 0 62%, rgba(0, 0, 0, 0.15) 70%, transparent 74%);
  cursor: pointer;
}

.bc-pedalboard-split .bc-pedalboard-split-switch:disabled
{
  cursor: default;
}

.bc-pedalboard-split .bc-pedalboard-split-switch-cap
{
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1.6em;
  height: 1.6em;
  margin: -0.8em 0 0 -0.8em;
  border-radius: 50%;
  background:
    radial-gradient(circle at 42% 36%, rgba(255, 255, 255, 0.95) 0 10%, rgba(255, 255, 255, 0) 38%),
    radial-gradient(circle at 50% 50%, #e9e9e9 0 52%, #b9b9b9 70%, #8e8e8e 86%, #6a6a6a 100%);
  box-shadow:
    inset 0 0.1em 0.05em rgba(255, 255, 255, 0.9),
    inset 0 -0.15em 0.15em rgba(0, 0, 0, 0.35),
    0 0.15em 0 #5e5e5e,
    0 0.25em 0.25em rgba(0, 0, 0, 0.45);
  transition: transform 0.08s, box-shadow 0.08s;
}

.bc-pedalboard-split .bc-pedalboard-split-switch-on .bc-pedalboard-split-switch-cap
{
  transform: translateY(0.1em);
  box-shadow:
    inset 0 0.1em 0.05em rgba(255, 255, 255, 0.75),
    inset 0 -0.1em 0.15em rgba(0, 0, 0, 0.4),
    0 0.05em 0 #5e5e5e,
    0 0.1em 0.1em rgba(0, 0, 0, 0.45);
}

.bc-pedalboard-split .bc-pedalboard-split-switch:focus-visible
{
  box-shadow: 0 0 0 0.15em var(--bc-pedalboard-split-text);
}

.bc-pedalboard-split .bc-pedalboard-split-switch-label
{
  font-size: 0.7em;
  font-weight: 800;
  line-height: 1;
}

/* the mix knob, engraved in the box's lettering color, A and B at its ends */
.bc-pedalboard-split .bc-pedalboard-split-unit .bc-knob
{
  --bc-knob-diameter: 3.2em;
  width: var(--bc-knob-diameter);
}

.bc-pedalboard-split .bc-pedalboard-split-unit .bc-knob .bc-knob-label
{
  display: none;
}

.bc-pedalboard-split .bc-pedalboard-split-unit .bc-knob .bc-knob-dial:focus-visible
{
  box-shadow: 0 0 0 0.125em var(--bc-pedalboard-split-text);
}

.bc-pedalboard-split .bc-pedalboard-split-mix-ends
{
  width: 4.6em;
  margin-top: -0.9em;
  font-size: 0.7em;
  font-weight: 800;
  opacity: 0.85;
}

/* the jacks on the boxes' sides, as on the pedals: a threaded barrel out of a nut */
.bc-pedalboard-split .bc-pedalboard-split-jack
{
  position: absolute;
  width: 0.75em;
  height: 1.125em;
  margin-top: -0.5625em;
  background:
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.25) 0 0.0625em, transparent 0.0625em 0.1875em),
    linear-gradient(180deg, #f4f4f4, #a8a8a8 45%, #5c5c5c);
  box-shadow: 0 0.1875em 0.25em rgba(0, 0, 0, 0.35);
}

.bc-pedalboard-split .bc-pedalboard-split-jack::after
{
  content: '';
  position: absolute;
  top: -0.3125em;
  bottom: -0.3125em;
  width: 0.3125em;
  border-radius: 0.0625em;
  background: linear-gradient(180deg, #e0e0e0, #9a9a9a 30%, #c8c8c8 55%, #5a5a5a);
  box-shadow: 0 0.1875em 0.25em rgba(0, 0, 0, 0.35);
}

.bc-pedalboard-split .bc-pedalboard-split-jack-left
{
  right: calc(100% + 0.3125em);
  border-radius: 0.1875em 0 0 0.1875em;
}

.bc-pedalboard-split .bc-pedalboard-split-jack-left::after
{
  left: 100%;
}

.bc-pedalboard-split .bc-pedalboard-split-jack-right
{
  left: calc(100% + 0.3125em);
  border-radius: 0 0.1875em 0.1875em 0;
}

.bc-pedalboard-split .bc-pedalboard-split-jack-right::after
{
  right: 100%;
}

/* a plugged cable's plug (the board draws the cable from its outer end) */
/* the cables behind the split (in the board's svg) take clicks when unpluggable: only the boxes and the units in the
   paths take the pointer, not the split's own area around them */
.bc-pedalboard-split
{
  pointer-events: none;
}

.bc-pedalboard-split .bc-pedalboard-split-unit,
.bc-pedalboard-split .bc-pedalboard-split-path > :not(.bc-pedalboard-split)
{
  pointer-events: auto;
}

/* silent or disabled: the boxes faded and gray (the units in the paths do it themselves) */
.bc-pedalboard-split.bc-pedalboard-split-silent > .bc-pedalboard-split-unit,
.bc-pedalboard-split.bc-pedalboard-split-disabled > .bc-pedalboard-split-unit
{
  opacity: 0.5;
  filter: grayscale(1);
}

.bc-pedalboard-split .bc-pedalboard-split-plug-pulled
{
  visibility: hidden;
}

.bc-pedalboard-split .bc-pedalboard-split-jack-unpluggable
{
  cursor: pointer;
}

.bc-pedalboard-split .bc-pedalboard-split-plug
{
  position: absolute;
  top: 50%;
  width: 1.4em;
  height: 0.85em;
  margin-top: -0.425em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.3)),
    #222;
  box-shadow: 0 0.15em 0.25em rgba(0, 0, 0, 0.4);
}

.bc-pedalboard-split .bc-pedalboard-split-jack-left .bc-pedalboard-split-plug
{
  right: 100%;
  border-radius: 0.35em 0.15em 0.15em 0.35em;
  border-right: 0.2em solid #c9c9c9;
}

.bc-pedalboard-split .bc-pedalboard-split-jack-right .bc-pedalboard-split-plug
{
  left: 100%;
  border-radius: 0.15em 0.35em 0.35em 0.15em;
  border-left: 0.2em solid #c9c9c9;
}

/* modern (the board's modern): the boxes as the modern pedals, the LED color as the accent */
.bc-pedalboard-split.bc-pedalboard-split-modern
{
  --bc-pedalboard-split-accent: var(--bc-pedalboard-split-led);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-unit
{
  color: #e9ebef;
  border-radius: 1em;
  background:
    linear-gradient(90deg, transparent, var(--bc-pedalboard-split-accent) 50%, transparent) 50% 0 / 60% 0.12em no-repeat,
    linear-gradient(180deg, color-mix(in oklab, var(--bc-pedalboard-split-color) 22%, #1b1d22), color-mix(in oklab, var(--bc-pedalboard-split-color) 12%, #16181c));
  box-shadow:
    inset 0 0 0 0.0625em rgba(255, 255, 255, 0.07),
    inset 0 0.0625em 0 rgba(255, 255, 255, 0.12),
    0 0 0 0.0625em rgba(0, 0, 0, 0.55),
    0 0.875em 1.75em rgba(0, 0, 0, 0.45);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-name
{
  font-weight: 600;
  letter-spacing: 0.2em;
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch-label,
.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-mix-ends,
.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-unit .bc-knob .bc-knob-label
{
  color: rgba(233, 235, 239, 0.55);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-led
{
  width: 1.2em;
  height: 0.22em;
  border-radius: 0.11em;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0.04em 0.08em rgba(0, 0, 0, 0.6);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-led.bc-pedalboard-split-led-on
{
  background: var(--bc-pedalboard-split-accent);
  box-shadow: 0 0 0.45em 0.05em var(--bc-pedalboard-split-accent);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch
{
  width: 2.6em;
  height: 2.1em;
  border-radius: 0.6em;
  background: linear-gradient(180deg, #0f1013, #1b1d22);
  box-shadow: inset 0 0 0 0.0625em rgba(255, 255, 255, 0.06), inset 0 0.1em 0.2em rgba(0, 0, 0, 0.7);
  transition: box-shadow 0.15s;
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch.bc-pedalboard-split-switch-on
{
  box-shadow: inset 0 0 0 0.08em var(--bc-pedalboard-split-accent), 0 0 0.7em color-mix(in srgb, var(--bc-pedalboard-split-accent) 35%, transparent);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch-cap
{
  inset: 0.22em;
  width: auto;
  height: auto;
  margin: 0;
  border-radius: 0.45em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0) 55%),
    linear-gradient(180deg, #34373e, #24262b);
  box-shadow: inset 0 0.0625em 0 rgba(255, 255, 255, 0.16), 0 0.1em 0.2em rgba(0, 0, 0, 0.5);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch-on .bc-pedalboard-split-switch-cap
{
  transform: translateY(0.05em) scale(0.985);
  box-shadow: inset 0 0.0625em 0 rgba(255, 255, 255, 0.12), 0 0.05em 0.1em rgba(0, 0, 0, 0.5);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-switch:focus-visible
{
  box-shadow: 0 0 0 0.15em var(--bc-pedalboard-split-accent);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-unit .bc-knob .bc-knob-track
{
  stroke: rgba(255, 255, 255, 0.09);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-unit .bc-knob .bc-knob-value
{
  stroke: var(--bc-pedalboard-split-accent);
  filter: drop-shadow(0 0 1.5px var(--bc-pedalboard-split-accent));
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-jack
{
  background:
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.35) 0 0.0625em, transparent 0.0625em 0.1875em),
    linear-gradient(180deg, #4a4e57, #2a2d33 45%, #151619);
}

.bc-pedalboard-split.bc-pedalboard-split-modern .bc-pedalboard-split-jack::after
{
  background: linear-gradient(180deg, #3d4048, #24262c 40%, #30333a 60%, #121316);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-pedalboard-split .bc-pedalboard-split-path,
  .bc-pedalboard-split .bc-pedalboard-split-led,
  .bc-pedalboard-split .bc-pedalboard-split-switch-cap,
  .bc-pedalboard-split .bc-pedalboard-split-switch
  {
    transition: none;
  }
}
</style>
