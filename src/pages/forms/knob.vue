<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-container :class="['knob-demo-dropdowns', 'px-1', 'pb-2']">
            <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            <bc-dropdown :icon="$icons.thickness" v-model:value="config.thickness" label="thickness" :items="mapToDropdownArray(config.thicknesses)" :visible-items="config.thicknesses.length" />
            <bc-dropdown :icon="$icons.animation" v-model:value="config.dragMode" label="drag-mode" :items="mapToDropdownArray(config.dragModes)" :visible-items="config.dragModes.length" />
            <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
          </bc-container>
          <bc-container :class="['px-1', 'pb-1', 'text-center']">
            <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            <bc-checkbox v-model:checked="config.innerLabel" label="inner-label" :block="false" />
            <bc-checkbox v-model:checked="config.showTicks" label="show-ticks" :block="false" />
            <bc-checkbox v-model:checked="config.minMaxLabels" label="min-max-labels" :block="false" />
            <bc-checkbox v-model:checked="config.wheel" label="wheel" :block="false" />
          </bc-container>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="item in config.items" :key="item.label" :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-card elevation="none">
              <bc-card-text x-align="center" :padding="['p-2']">
                <bc-knob
                  v-model:value="item.value"
                  :min="item.min"
                  :max="item.max"
                  :step="item.step"
                  :angle-range="item.angleRange"
                  :ticks="item.ticks"
                  :thickness="parseInt(config.thickness[0], 10)"
                  :value-template="templates[item.template]"
                  :color="config.color[0]"
                  :variant="config.variant[0]"
                  :size="config.size[0]"
                  :drag-mode="config.dragMode[0]"
                  :label="config.label ? item.label : null"
                  :hint="config.hint ? item.hint : null"
                  :labels="{ knob: item.label }"
                  :inner-label="config.innerLabel"
                  :show-ticks="config.showTicks"
                  :min-max-labels="config.minMaxLabels"
                  :wheel="config.wheel"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
                  @update:value="onUpdateValue"
                  @change="onChange" />
                <bc-divider :class="['m-1']" />
                <bc-card-text x-align="center">
                  <code-chunk>v-model:value: {{ item.value }}</code-chunk>
                </bc-card-text>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['p-3']">
          <div :class="['knob-demo-amp', 'knob-demo-styled', ampOn ? 'knob-demo-amp-on' : null]">
            <div :class="['knob-demo-amp-faceplate']">
              <div :class="['knob-demo-amp-jacks']" aria-hidden="true">
                <div v-for="jack in ['hi', 'lo']" :key="jack" :class="['knob-demo-amp-jack-cell']">
                  <span :class="['knob-demo-amp-jack']" />
                  <span :class="['knob-demo-caption']">{{ jack }}</span>
                </div>
                <span :class="['knob-demo-caption']">input</span>
              </div>
              <div :class="['knob-demo-amp-controls']">
                <bc-knob
                  v-for="control in config.amp"
                  :key="control.label"
                  v-model:value="control.value"
                  size="sm"
                  :min="0"
                  :max="10"
                  :step="0.1"
                  :ticks="10"
                  :thickness="2"
                  :label="control.label"
                  show-ticks
                  min-max-labels
                  labels-uppercase
                  @change="onChange">
                  <template v-slot="{ value }">
                    <span :class="['knob-demo-cap']" :style="{ transform: `rotate(${capAngle(value)}deg)` }" aria-hidden="true">
                      <span :class="['knob-demo-cap-pointer']" />
                    </span>
                  </template>
                </bc-knob>
              </div>
              <div :class="['knob-demo-amp-power-cell']">
                <span :class="['knob-demo-amp-lamp']" aria-hidden="true" />
                <button type="button" :class="['knob-demo-amp-power']" :aria-pressed="ampOn ? 'true' : 'false'" @click="ampOn = !ampOn">
                  <span :class="['knob-demo-amp-power-lever']" aria-hidden="true" />
                  <span :class="['sr-only']">Power</span>
                </button>
                <span :class="['knob-demo-caption']" aria-hidden="true">power</span>
              </div>
            </div>
            <div :class="['knob-demo-amp-badge']" aria-hidden="true">
              <span :class="['knob-demo-amp-logo']">Becquerel</span>
              <span :class="['knob-demo-amp-model']">BCQ-100 · all tube</span>
            </div>
          </div>
        </bc-container>
        <bc-container :class="['text-sm', 'pb-3', 'px-3', 'opacity-70', 'text-center']">
          seven knobs from <code>0</code> to <code>10</code> in steps of <code>0.1</code> with <code>show-ticks</code> and <code>min-max-labels</code>; the default slot draws the knob caps, the arc is hidden with CSS
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['knob-demo-pedals', 'p-3']">
          <div v-for="pedal in config.pedals" :key="pedal.name" :class="['knob-demo-pedal-cell']">
            <div
              role="group"
              :aria-label="`${pedal.name} pedal`"
              :class="['knob-demo-pedal', 'knob-demo-styled', pedal.on ? 'knob-demo-pedal-on' : null]"
              :style="{ '--knob-demo-pedal-color': pedal.color, '--knob-demo-pedal-text': pedal.text }">
              <span v-for="screw in ['tl', 'tr', 'bl', 'br']" :key="screw" :class="['knob-demo-pedal-screw', `knob-demo-pedal-screw-${screw}`]" aria-hidden="true" />
              <div :class="['knob-demo-pedal-knobs']">
                <bc-knob
                  v-for="control in pedal.knobs"
                  :key="control.label"
                  v-model:value="control.value"
                  size="xs"
                  :min="0"
                  :max="10"
                  :step="0.1"
                  :thickness="2"
                  :label="control.label"
                  labels-uppercase
                  @change="onChange">
                  <template v-slot="{ value }">
                    <span :class="['knob-demo-cap']" :style="{ transform: `rotate(${capAngle(value)}deg)` }" aria-hidden="true">
                      <span :class="['knob-demo-cap-pointer']" />
                    </span>
                  </template>
                </bc-knob>
              </div>
              <div :class="['knob-demo-pedal-led-row']" aria-hidden="true">
                <span :class="['knob-demo-pedal-led']" />
                <span :class="['knob-demo-caption']">check</span>
              </div>
              <div :class="['knob-demo-pedal-name']" aria-hidden="true">
                <span :class="['knob-demo-pedal-type']">{{ pedal.name }}</span>
                <span :class="['knob-demo-caption']">Becquerel · {{ pedal.model }}</span>
              </div>
              <button type="button" :class="['knob-demo-pedal-switch']" :aria-pressed="pedal.on ? 'true' : 'false'" @click="pedal.on = !pedal.on">
                <span :class="['knob-demo-pedal-switch-nut']" aria-hidden="true" />
                <span :class="['knob-demo-pedal-switch-cap']" aria-hidden="true" />
                <span :class="['sr-only']">{{ pedal.name }} on</span>
              </button>
            </div>
            <bc-container :class="['knob-demo-pedal-values', 'mt-3']">
              <template v-for="(control, index) in pedal.knobs" :key="control.label">
                <bc-divider v-if="index" :class="['w-full']" />
                <code-chunk>{{ control.label.toLowerCase() }}: {{ control.value }}</code-chunk>
              </template>
            </bc-container>
          </div>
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
  name: 'PageBcKnob',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      ampOn: true,
      // value-template functions can't live in the page json
      templates: {
        percent: value => `${value}%`,
        decibel: value => `${value > 0 ? '+' : ''}${value.toFixed(1)} dB`,
        celsius: value => `${value.toFixed(1)}°C`
      }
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
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-knob', $event)
    },
    onChange ($event) {
      this.log('@change', 'bc-knob', $event)
    },
    // the amp knob caps turn with the value: 0 at -135 degrees, 10 at 135 (the default angle-range of 270)
    capAngle (value) {
      return -135 + value / 10 * 270
    }
  }
}
</script>
<style>
.knob-demo-dropdowns
{
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 576px)
{
  .knob-demo-dropdowns
  {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* the amp panel: fixed colors in both themes, as a real amp has */
.knob-demo-amp
{
  max-width: 1040px;
  margin: 0 auto;
  padding: 14px 14px 10px;
  border-radius: 14px;
  /* black tolex: a fine diagonal weave over a dark gradient */
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 4px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.35) 0 1px, transparent 1px 4px),
    linear-gradient(180deg, #2b2b2b, #121212);
  box-shadow: inset 0 0 0 2px #3a3a3a, inset 0 2px 0 rgba(255, 255, 255, 0.08), 0 12px 30px rgba(0, 0, 0, 0.45);
  color: #1c1810;
}

/* brushed gold: fine horizontal lines over a light sweep */
.knob-demo-amp-faceplate
{
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 22px 14px;
  border-radius: 6px;
  background:
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.07) 0 1px, rgba(0, 0, 0, 0.04) 1px 2px),
    linear-gradient(100deg, #a8843f 0%, #e6c97a 28%, #c9a556 52%, #f0d99a 74%, #b08c45 100%);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 0 0 3px #0c0c0c;
}

.knob-demo-amp-controls
{
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 10px;
}

/* amp and pedal knobs: no arc, track or thumb (the caps from the default slot show the value), engraved labels */
.knob-demo-styled .bc-knob .bc-knob-track,
.knob-demo-styled .bc-knob .bc-knob-value,
.knob-demo-styled .bc-knob .bc-knob-thumb
{
  display: none;
}

.knob-demo-amp .bc-knob .bc-knob-tick,
.knob-demo-amp .bc-knob .bc-knob-tick.bc-knob-tick-active
{
  stroke: #1c1810;
  stroke-width: 1.5;
  opacity: 0.85;
}

.knob-demo-styled .bc-knob .bc-knob-label
{
  font-weight: 700;
  letter-spacing: 0.12em;
  font-size: 0.7rem;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
}

.knob-demo-amp .bc-knob .bc-knob-min-max
{
  opacity: 0.8;
  font-weight: 700;
  font-size: 0.65rem;
}

.knob-demo-styled .bc-knob .bc-knob-dial:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

/* seven knobs and the jacks and power switch on one row: a little smaller than size sm */
.knob-demo-amp .bc-knob.bc-knob
{
  --bc-knob-diameter: 4.75rem;
}

/* the cap: wider than the slot's area, a black knurled skirt with a shiny top and a white pointer line */
.knob-demo-cap
{
  position: relative;
  flex-shrink: 0;
  width: 150%;
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 58%, rgba(0, 0, 0, 0.4) 59%, transparent 61%),
    radial-gradient(circle at 38% 30%, #5c5c5c 0%, #262626 34%, #0d0d0d 70%),
    repeating-conic-gradient(#1a1a1a 0 5deg, #050505 5deg 10deg);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.55), 0 1px 1px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.25);
}

.knob-demo-cap-pointer
{
  position: absolute;
  left: 50%;
  top: 6%;
  width: 3px;
  height: 34%;
  border-radius: 2px;
  transform: translateX(-50%);
  background: #f4efe2;
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.6);
}

.knob-demo-caption
{
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
}

.knob-demo-amp-jacks,
.knob-demo-amp-power-cell
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.knob-demo-amp-jack-cell
{
  display: flex;
  align-items: center;
  gap: 6px;
}

/* a chrome nut around a black hole */
.knob-demo-amp-jack
{
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: radial-gradient(circle, #050505 0 30%, #6d6d6d 33%, #f2f2f2 45%, #8c8c8c 62%, #d9d9d9 78%, #5a5a5a 100%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

/* the jewel lamp: dark red, glowing while on */
.knob-demo-amp-lamp
{
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #8a3a3a, #3d0b0b 70%);
  box-shadow: 0 0 0 3px #bdbdbd, 0 0 0 4px #555, inset 0 -2px 3px rgba(0, 0, 0, 0.6);
  transition: background 0.2s, box-shadow 0.2s;
}

.knob-demo-amp-on .knob-demo-amp-lamp
{
  background: radial-gradient(circle at 40% 35%, #fff2c4, #ff4a2b 35%, #a10f0f 75%);
  box-shadow: 0 0 0 3px #bdbdbd, 0 0 0 4px #555, 0 0 14px 4px rgba(255, 60, 30, 0.65);
}

/* the toggle switch: a chrome lever in a round bezel, up while on */
.knob-demo-amp-power
{
  position: relative;
  width: 30px;
  height: 46px;
  padding: 0;
  border: none;
  border-radius: 15px;
  background: radial-gradient(circle at 50% 50%, #1a1a1a 0 9px, #9d9d9d 10px, #e8e8e8 12px, #7a7a7a 15px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  cursor: pointer;
}

.knob-demo-amp-power:focus-visible
{
  box-shadow: 0 0 0 2px #1c1810;
}

.knob-demo-amp-power-lever
{
  position: absolute;
  left: 50%;
  top: 50%;
  width: 8px;
  height: 22px;
  border-radius: 4px;
  background: linear-gradient(90deg, #8d8d8d, #f7f7f7 45%, #a9a9a9);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
  transform: translate(-50%, 0);
  transition: transform 0.15s;
}

.knob-demo-amp-on .knob-demo-amp-power-lever
{
  transform: translate(-50%, -100%);
}

/* the logo plate on the tolex */
.knob-demo-amp-badge
{
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 12px;
  padding-top: 8px;
}

.knob-demo-amp-logo
{
  font-family: 'Brush Script MT', 'Segoe Script', cursive;
  font-size: 1.9rem;
  line-height: 1;
  color: #e9cf86;
  text-shadow: 0 1px 0 #5a4520, 0 2px 3px rgba(0, 0, 0, 0.7);
}

.knob-demo-amp-model
{
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: #bfa766;
}

@media (max-width: 768px)
{
  .knob-demo-amp-faceplate
  {
    flex-wrap: wrap;
    justify-content: center;
  }

  .knob-demo-amp-jacks
  {
    flex-direction: row;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .knob-demo-amp-lamp,
  .knob-demo-amp-power-lever
  {
    transition: none;
  }
}

/* the pedals: painted die-cast boxes in the usual effect colors, from --knob-demo-pedal-color/-text */
.knob-demo-pedals
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 28px;
}

.knob-demo-pedal-values
{
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 16px;
  gap: 4px;
}

.knob-demo-pedal
{
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 15rem;
  padding: 16px 16px 20px;
  border-radius: 12px;
  color: var(--knob-demo-pedal-text);
  background:
    /* boot wear around the footswitch (paint rubbed thin and dirty) and grime in the lower corners, which stay put
       while the wear layers above are mirrored */
    radial-gradient(ellipse 38% 16% at 50% 84%, rgba(60, 50, 40, 0.28), rgba(200, 200, 190, 0.18) 55%, transparent 75%),
    radial-gradient(ellipse 30% 20% at 0% 100%, rgba(40, 30, 20, 0.25), transparent 70%),
    radial-gradient(ellipse 30% 20% at 100% 100%, rgba(40, 30, 20, 0.2), transparent 70%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 22%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.22)),
    var(--knob-demo-pedal-color);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25), inset 0 2px 0 rgba(255, 255, 255, 0.4), 0 10px 22px rgba(0, 0, 0, 0.35), 0 2px 4px rgba(0, 0, 0, 0.3);
}


/* battle wear, on the paint but under the knobs and lettering (isolation + z-index -1): grain, aluminium showing
   through chips at the corners and edges, long scratches; the second and third pedal get the same pattern mirrored and turned, so the three don't look alike */
.knob-demo-pedal::before,
.knob-demo-pedal::after
{
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
}

.knob-demo-pedal::before
{
  background:
    /* chips: bare aluminium with a dark paint edge, two overlapping ellipses each for a ragged outline */
    radial-gradient(ellipse 8px 4px at 4% 10%, #b9b7ae 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 5px 5px at 5.5% 12.5%, #b9b7ae 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 4px 7px at 96.5% 31%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 3px 4px at 95.5% 33.5%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 10px 4px at 90% 96.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 5px 5px at 86.5% 95.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 3px 2px at 22% 97.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 2px 3px at 23.2% 96.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 3px 2px at 3% 64%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 2px 4px at 2.2% 66%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 2px 1.5px at 63% 55%, #b9b7ae 0 55%, transparent 72%),
    radial-gradient(ellipse 1.5px 1.5px at 35% 48%, #b9b7ae 0 55%, transparent 72%),
    radial-gradient(ellipse 1.5px 1px at 78% 44%, #b9b7ae 0 55%, transparent 72%),
    /* scratches */
    linear-gradient(162deg, transparent 49.6%, rgba(255, 255, 255, 0.45) 49.8% 50.1%, rgba(0, 0, 0, 0.2) 50.2% 50.4%, transparent 50.6%) 12% 58% / 70% 18% no-repeat,
    linear-gradient(28deg, transparent 49.5%, rgba(255, 255, 255, 0.35) 49.7% 50.2%, transparent 50.4%) 85% 70% / 40% 14% no-repeat,
    linear-gradient(95deg, transparent 49.4%, rgba(255, 255, 255, 0.3) 49.6% 50.1%, transparent 50.3%) 30% 22% / 30% 30% no-repeat,
    /* grain */
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.15 0 0 0 0 0.12 0 0 0 0 0.1 0 0 0 0.55 -0.12'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* the edges rubbed through to the metal, in patches (a noise mask) */
.knob-demo-pedal::after
{
  box-shadow: inset 0 0 0 2px rgba(205, 205, 198, 0.75), inset 0 0 6px 3px rgba(205, 205, 198, 0.35);
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 -3.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 -3.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

.knob-demo-pedal-cell:nth-child(2) .knob-demo-pedal::before
{
  transform: scaleX(-1);
}

.knob-demo-pedal-cell:nth-child(3) .knob-demo-pedal::before
{
  transform: scaleY(-1) scaleX(-1);
}

.knob-demo-pedal-cell:nth-child(3) .knob-demo-pedal::after
{
  transform: rotate(180deg);
}

/* the printed name, partly rubbed off */
.knob-demo-pedal-type
{
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='40'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.35' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='40'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.35' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}


.knob-demo-pedal-screw
{
  position: absolute;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: linear-gradient(135deg, transparent 42%, rgba(0, 0, 0, 0.55) 42% 58%, transparent 58%), radial-gradient(circle at 35% 35%, #f2f2f2, #8a8a8a 70%);
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
}

.knob-demo-pedal-screw-tl
{
  top: 7px;
  left: 7px;
}

.knob-demo-pedal-screw-tr
{
  top: 7px;
  right: 7px;
}

.knob-demo-pedal-screw-bl
{
  bottom: 7px;
  left: 7px;
}

.knob-demo-pedal-screw-br
{
  bottom: 7px;
  right: 7px;
}

.knob-demo-pedal-knobs
{
  display: flex;
  justify-content: center;
  gap: 4px;
}

.knob-demo-pedal .bc-knob .bc-knob-label
{
  font-size: 0.6rem;
  text-shadow: none;
}

.knob-demo-pedal-led-row
{
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 10px 0 6px;
}

.knob-demo-pedal-led
{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #8a3a3a, #3d0b0b 70%);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.35);
  transition: background 0.15s, box-shadow 0.15s;
}

.knob-demo-pedal-on .knob-demo-pedal-led
{
  background: radial-gradient(circle at 40% 35%, #fff2c4, #ff4a2b 40%, #a10f0f 80%);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.35), 0 0 10px 3px rgba(255, 60, 30, 0.75);
}

.knob-demo-pedal-name
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  margin-bottom: 14px;
}

.knob-demo-pedal-type
{
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.1;
}

.knob-demo-pedal .knob-demo-caption
{
  text-shadow: none;
  opacity: 0.8;
}

/* the footswitch, lit from the top left: a faceted hex nut with a dark recess, and a short chrome button in it whose
   domed top, lit upper rim and shadowed lower rim make the cylinder; pressed in (lower, smaller shadow) while on */
.knob-demo-pedal-switch
{
  position: relative;
  width: 60px;
  height: 60px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.knob-demo-pedal-switch-nut
{
  position: absolute;
  inset: 0;
  clip-path: polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%);
  background:
    radial-gradient(circle, transparent 0 17px, rgba(0, 0, 0, 0.55) 17px 19px, rgba(0, 0, 0, 0.15) 20px, transparent 22px),
    conic-gradient(from 30deg, #c4c4c4 0 60deg, #8b8b8b 60deg 120deg, #6c6c6c 120deg 180deg, #a2a2a2 180deg 240deg, #e6e6e6 240deg 300deg, #f6f6f6 300deg 360deg);
}

/* the nut's shadow on the paint: clip-path would cut a box-shadow, so a blurred copy of the hexagon below it */
.knob-demo-pedal-switch::before
{
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%);
  background: rgba(0, 0, 0, 0.35);
  transform: translate(2px, 3px);
  filter: blur(2px);
}

.knob-demo-pedal-switch-cap
{
  position: absolute;
  left: 50%;
  top: 50%;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 42% 36%, rgba(255, 255, 255, 0.95) 0 10%, rgba(255, 255, 255, 0) 38%),
    radial-gradient(circle at 50% 50%, #e9e9e9 0 52%, #b9b9b9 70%, #8e8e8e 86%, #6a6a6a 100%);
  box-shadow:
    inset 0 2px 1px rgba(255, 255, 255, 0.9),
    inset 0 -3px 3px rgba(0, 0, 0, 0.35),
    0 3px 0 #5e5e5e,
    0 5px 5px rgba(0, 0, 0, 0.45);
  transition: transform 0.08s, box-shadow 0.08s;
}

.knob-demo-pedal-on .knob-demo-pedal-switch-cap
{
  transform: translateY(2px);
  box-shadow:
    inset 0 2px 1px rgba(255, 255, 255, 0.75),
    inset 0 -2px 3px rgba(0, 0, 0, 0.4),
    0 1px 0 #5e5e5e,
    0 2px 2px rgba(0, 0, 0, 0.45);
}

.knob-demo-pedal-switch:focus-visible
{
  box-shadow: 0 0 0 3px var(--knob-demo-pedal-text);
}

@media (prefers-reduced-motion: reduce)
{
  .knob-demo-pedal-led,
  .knob-demo-pedal-switch-cap
  {
    transition: none;
  }
}
</style>
