<template>
  <bc-container :class="componentCssClasses" :style="componentStyle">
    <div :class="[`${baseCss}-start`]">
      <div v-if="platform === 'macos' && buttons" :class="[`${baseCss}-lights`]" :aria-hidden="buttonsInteractive ? null : 'true'">
        <component
          :is="buttonsInteractive ? 'button' : 'span'"
          v-for="button in macButtons"
          :key="button.event"
          :type="buttonsInteractive ? 'button' : null"
          :aria-label="buttonsInteractive ? button.label : null"
          :title="buttonsInteractive ? button.label : null"
          :class="[`${baseCss}-light`, `${baseCss}-light-${button.event}`]"
          @click="onButtonClick(button.event, $event)">
          <bc-icon v-if="buttonsInteractive" :name="button.icon" provider="mdi" :size="1" :class="[`${baseCss}-light-icon`]" />
        </component>
      </div>
      <span v-if="isMobile" aria-hidden="true" :class="[`${baseCss}-time`]">{{ timeText }}</span>
      <slot name="left" />
      <template v-if="platform === 'windows'">
        <slot>
          <span v-if="title" :class="[`${baseCss}-title`]">{{ title }}</span>
        </slot>
      </template>
    </div>
    <div :class="[`${baseCss}-middle`]">
      <template v-if="platform !== 'windows'">
        <slot>
          <span v-if="title" :class="[`${baseCss}-title`]">{{ title }}</span>
        </slot>
      </template>
    </div>
    <div :class="[`${baseCss}-end`]">
      <slot name="right" />
      <div v-if="isMobile" aria-hidden="true" :class="[`${baseCss}-indicators`]">
        <template v-if="platform === 'ios'">
          <span v-if="signalBars !== null" :class="[`${baseCss}-signal`]">
            <span v-for="bar in 4" :key="bar" :class="[`${baseCss}-signal-bar`, bar <= signalBars ? `${baseCss}-signal-bar-on` : null]" />
          </span>
          <bc-icon v-if="wifi" name="wifi" provider="mdi" :size="1.15" />
          <span v-if="batteryLevel !== null" :class="[`${baseCss}-battery`, batteryLow ? `${baseCss}-battery-low` : null, charging ? `${baseCss}-battery-charging` : null]">
            <span :class="[`${baseCss}-battery-fill`]" :style="{ width: `${batteryLevel}%` }" />
            <bc-icon v-if="charging" name="lightning-bolt" provider="mdi" :size="0.8" :class="[`${baseCss}-battery-bolt`]" />
          </span>
        </template>
        <template v-else>
          <bc-icon v-if="wifi" name="wifi-strength-4" provider="mdi" :size="1.1" />
          <bc-icon v-if="signalBars !== null" :name="signalBars ? `network-strength-${signalBars}` : 'network-strength-outline'" provider="mdi" :size="1.1" />
          <bc-icon v-if="batteryLevel !== null" :name="androidBatteryIcon" provider="mdi" :size="1.1" :class="[batteryLow ? `${baseCss}-battery-low` : null]" />
        </template>
      </div>
      <div v-if="platform === 'windows' && buttons" :class="[`${baseCss}-window-buttons`]" :aria-hidden="buttonsInteractive ? null : 'true'">
        <component
          :is="buttonsInteractive ? 'button' : 'span'"
          v-for="button in windowsButtons"
          :key="button.event"
          :type="buttonsInteractive ? 'button' : null"
          :aria-label="buttonsInteractive ? button.label : null"
          :title="buttonsInteractive ? button.label : null"
          :class="[`${baseCss}-window-button`, `${baseCss}-window-button-${button.event}`]"
          @click="onButtonClick(button.event, $event)">
          <bc-icon :name="button.icon" provider="mdi" :size="1.15" />
        </component>
      </div>
    </div>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  close: 'Close',
  minimize: 'Minimize',
  maximize: 'Maximize',
  restore: 'Restore'
}

const MOBILE_PLATFORMS = ['ios', 'android']

const LOW_BATTERY = 20

export default {
  name: 'BcSystemBar',
  components: {
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('system-bar'),
      now: new Date(),
      clockTimer: null
    }
  },
  emits: [
    'close',
    'minimize',
    'maximize'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.platform}`,
        `${this.baseCss}-theme-${this.theme}`,
        this.color ? this.makeUiColorVariant(this.color, this.variant) : `${this.baseCss}-plain`,
        this.buttonsInteractive ? `${this.baseCss}-interactive` : null,
        'select-none'
      ]
    },
    componentStyle () {
      const height = this.height
      if (height === undefined || height === null || height === '') {
        return null
      }
      return {
        '--bc-system-bar-height': typeof height === 'number' || /^\d+(\.\d+)?$/.test(height) ? `${height}px` : height
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isMobile () {
      return MOBILE_PLATFORMS.includes(this.platform)
    },
    // status bars show the time without AM/PM, also on 12-hour clocks
    timeText () {
      if (this.time) {
        return this.time
      }
      try {
        return new Intl.DateTimeFormat(this.locale || undefined, { hour: 'numeric', minute: '2-digit' })
          .formatToParts(this.now)
          .filter(part => part.type !== 'dayPeriod')
          .map(part => part.value)
          .join('')
          .trim()
      } catch (error) {
        return `${this.now.getHours()}:${String(this.now.getMinutes()).padStart(2, '0')}`
      }
    },
    // null hides the indicator
    signalBars () {
      if (this.signal === null || this.signal === undefined) {
        return null
      }
      return Math.min(4, Math.max(0, Math.round(this.signal)))
    },
    batteryLevel () {
      if (this.battery === null || this.battery === undefined) {
        return null
      }
      return Math.min(100, Math.max(0, Math.round(this.battery)))
    },
    batteryLow () {
      return !this.charging && this.batteryLevel !== null && this.batteryLevel <= LOW_BATTERY
    },
    // mdi has battery icons in steps of 10
    androidBatteryIcon () {
      const step = Math.round(this.batteryLevel / 10) * 10
      if (this.charging) {
        return step === 0 ? 'battery-charging-outline' : `battery-charging-${step}`
      }
      if (step === 0) {
        return 'battery-outline'
      }
      return step === 100 ? 'battery' : `battery-${step}`
    },
    macButtons () {
      const labels = this.currentLabels
      return [
        { event: 'close', icon: 'close', label: labels.close },
        { event: 'minimize', icon: 'minus', label: labels.minimize },
        { event: 'maximize', icon: 'arrow-expand', label: this.maximized ? labels.restore : labels.maximize }
      ]
    },
    windowsButtons () {
      const labels = this.currentLabels
      return [
        { event: 'minimize', icon: 'window-minimize', label: labels.minimize },
        { event: 'maximize', icon: this.maximized ? 'window-restore' : 'window-maximize', label: this.maximized ? labels.restore : labels.maximize },
        { event: 'close', icon: 'close', label: labels.close }
      ]
    }
  },
  props: {
    battery: {
      type: Number,
      default: 100
    },
    buttons: {
      type: Boolean,
      default: true
    },
    buttonsInteractive: {
      type: Boolean,
      default: false
    },
    charging: {
      type: Boolean,
      default: false
    },
    color: {
      type: String
    },
    height: {
      type: [
        Number,
        String
      ]
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    locale: {
      type: String
    },
    maximized: {
      type: Boolean,
      default: false
    },
    platform: {
      type: String,
      default: 'macos'
    },
    signal: {
      type: Number,
      default: 4
    },
    theme: {
      type: String,
      default: 'auto'
    },
    time: {
      type: String
    },
    title: {
      type: String
    },
    variant: {
      type: String,
      default: 'solid'
    },
    wifi: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    this.scheduleClock()
  },
  beforeUnmount () {
    clearTimeout(this.clockTimer)
  },
  methods: {
    // the clock moves on at every full minute
    scheduleClock () {
      clearTimeout(this.clockTimer)
      const now = new Date()
      this.now = now
      const wait = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds())
      this.clockTimer = setTimeout(this.scheduleClock, wait + 50)
    },
    onButtonClick (name, $event) {
      if (this.buttonsInteractive) {
        this.$emit(name, $event)
      }
    }
  }
}
</script>
<style>
.bc-system-bar
{
  --bc-system-bar-height: 1.75rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  height: var(--bc-system-bar-height);
  padding: 0 0.75rem;
  font-size: 0.8125rem;
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
}

.bc-system-bar .bc-system-bar-start,
.bc-system-bar .bc-system-bar-middle,
.bc-system-bar .bc-system-bar-end
{
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-width: 0;
  height: 100%;
}

.bc-system-bar .bc-system-bar-middle
{
  justify-content: center;
}

.bc-system-bar .bc-system-bar-end
{
  justify-content: flex-end;
}

.bc-system-bar .bc-system-bar-title
{
  overflow: hidden;
  text-overflow: ellipsis;
}

/* themes: auto follows the app, light and dark are fixed; colored bars (color prop) take the bg-* classes instead */
.bc-system-bar.bc-system-bar-plain
{
  background: var(--bc-system-bar-background);
  color: var(--bc-system-bar-text);
}

/* macos: the window bar with the traffic lights */
.bc-system-bar.bc-system-bar-macos
{
  --bc-system-bar-height: 1.75rem;
  --bc-system-bar-background: #e8e6e8;
  --bc-system-bar-text: #4d4d4d;
  --bc-system-bar-border: #d0ced0;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  font-weight: 600;
  padding: 0 0.625rem;
}

.bc-system-bar.bc-system-bar-macos.bc-system-bar-plain
{
  box-shadow: inset 0 -1px 0 var(--bc-system-bar-border);
}

.bc-system-bar-macos.bc-system-bar-theme-dark,
.bc-app-theme-dark .bc-system-bar-macos.bc-system-bar-theme-auto
{
  --bc-system-bar-background: #2f2d30;
  --bc-system-bar-text: #d8d8d8;
  --bc-system-bar-border: #121112;
}

.bc-system-bar .bc-system-bar-lights
{
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-right: 0.375rem;
}

.bc-system-bar .bc-system-bar-light
{
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 0.75rem;
  height: 0.75rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.18);
  color: rgba(0, 0, 0, 0.55);
  font-size: 0.5625rem;
  cursor: default;
}

.bc-system-bar .bc-system-bar-light-close
{
  background: #ff5f57;
}

.bc-system-bar .bc-system-bar-light-minimize
{
  background: #febc2e;
}

.bc-system-bar .bc-system-bar-light-maximize
{
  background: #28c840;
}

/* the glyphs show while the pointer is over any of the three lights, as on macOS */
.bc-system-bar .bc-system-bar-light-icon
{
  opacity: 0;
}

.bc-system-bar .bc-system-bar-lights:hover .bc-system-bar-light-icon,
.bc-system-bar .bc-system-bar-light:focus-visible .bc-system-bar-light-icon
{
  opacity: 1;
}

.bc-system-bar .bc-system-bar-light:focus-visible
{
  box-shadow: 0 0 0 2px var(--bc-system-bar-text, currentColor);
}

.bc-system-bar .bc-system-bar-light-maximize .bc-system-bar-light-icon
{
  transform: rotate(90deg);
}

/* windows: title on the left, caption buttons on the right */
.bc-system-bar.bc-system-bar-windows
{
  --bc-system-bar-height: 2rem;
  --bc-system-bar-background: #f3f3f3;
  --bc-system-bar-text: #1a1a1a;
  font-family: 'Segoe UI Variable Text', 'Segoe UI', Tahoma, Arial, sans-serif;
  font-size: 0.75rem;
  padding-right: 0;
}

.bc-system-bar-windows.bc-system-bar-theme-dark,
.bc-app-theme-dark .bc-system-bar-windows.bc-system-bar-theme-auto
{
  --bc-system-bar-background: #202020;
  --bc-system-bar-text: #ffffff;
}

.bc-system-bar .bc-system-bar-window-buttons
{
  display: flex;
  align-self: stretch;
  margin-left: 0.25rem;
}

.bc-system-bar .bc-system-bar-window-button
{
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.875rem;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 0.75rem;
  cursor: default;
}

.bc-system-bar.bc-system-bar-interactive .bc-system-bar-window-button:hover
{
  background: rgba(127, 127, 127, 0.18);
}

.bc-system-bar.bc-system-bar-interactive .bc-system-bar-window-button-close:hover
{
  background: #c42b1c;
  color: #ffffff;
}

.bc-system-bar .bc-system-bar-window-button:focus-visible
{
  box-shadow: inset 0 0 0 2px currentColor;
}

/* ios and android: status bars with the time and the indicators */
.bc-system-bar.bc-system-bar-ios
{
  --bc-system-bar-height: 2.75rem;
  --bc-system-bar-background: #ffffff;
  --bc-system-bar-text: #000000;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  font-size: 0.9375rem;
  font-weight: 600;
  padding: 0 1.75rem;
}

.bc-system-bar.bc-system-bar-android
{
  --bc-system-bar-height: 1.75rem;
  --bc-system-bar-background: #f3edf7;
  --bc-system-bar-text: #1d1b20;
  font-family: Roboto, 'Google Sans', 'Segoe UI', Arial, sans-serif;
  font-size: 0.8125rem;
  font-weight: 500;
  padding: 0 1rem;
}

.bc-system-bar-ios.bc-system-bar-theme-dark,
.bc-app-theme-dark .bc-system-bar-ios.bc-system-bar-theme-auto
{
  --bc-system-bar-background: #000000;
  --bc-system-bar-text: #ffffff;
}

.bc-system-bar-android.bc-system-bar-theme-dark,
.bc-app-theme-dark .bc-system-bar-android.bc-system-bar-theme-auto
{
  --bc-system-bar-background: #1d1b20;
  --bc-system-bar-text: #e6e0e9;
}

.bc-system-bar .bc-system-bar-time
{
  font-variant-numeric: tabular-nums;
}

/* the time is centered in the left ear, the indicators keep to the right edge so a wide middle (a camera cutout) doesn't cover them */
.bc-system-bar.bc-system-bar-ios .bc-system-bar-start
{
  justify-content: center;
}

.bc-system-bar .bc-system-bar-indicators
{
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.bc-system-bar.bc-system-bar-android .bc-system-bar-indicators
{
  gap: 0.125rem;
}

.bc-system-bar .bc-system-bar-signal
{
  display: flex;
  align-items: flex-end;
  gap: 0.125rem;
  height: 0.6875rem;
}

.bc-system-bar .bc-system-bar-signal-bar
{
  width: 0.1875rem;
  border-radius: 1px;
  background: currentColor;
  opacity: 0.3;
}

.bc-system-bar .bc-system-bar-signal-bar:nth-child(1)
{
  height: 35%;
}

.bc-system-bar .bc-system-bar-signal-bar:nth-child(2)
{
  height: 55%;
}

.bc-system-bar .bc-system-bar-signal-bar:nth-child(3)
{
  height: 78%;
}

.bc-system-bar .bc-system-bar-signal-bar:nth-child(4)
{
  height: 100%;
}

.bc-system-bar .bc-system-bar-signal-bar.bc-system-bar-signal-bar-on
{
  opacity: 1;
}

/* the ios battery: an outline with the level as its fill, the cap drawn by ::after */
.bc-system-bar .bc-system-bar-battery
{
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 1.5625rem;
  height: 0.75rem;
  padding: 0.125rem;
  margin-right: 0.125rem;
  border-radius: 0.25rem;
  box-shadow: inset 0 0 0 1px rgba(127, 127, 127, 0.6);
}

.bc-system-bar .bc-system-bar-battery::after
{
  content: '';
  position: absolute;
  top: 50%;
  right: -0.1875rem;
  width: 0.09375rem;
  height: 0.25rem;
  border-radius: 0 1px 1px 0;
  background: currentColor;
  opacity: 0.45;
  transform: translateY(-50%);
}

.bc-system-bar .bc-system-bar-battery-fill
{
  position: absolute;
  top: 0.125rem;
  bottom: 0.125rem;
  left: 0.125rem;
  max-width: calc(100% - 0.25rem);
  border-radius: 0.125rem;
  background: currentColor;
}

.bc-system-bar .bc-system-bar-battery.bc-system-bar-battery-low .bc-system-bar-battery-fill
{
  background: #ff3b30;
}

.bc-system-bar.bc-system-bar-android .bc-system-bar-battery-low
{
  color: #ff3b30;
}

.bc-system-bar .bc-system-bar-battery.bc-system-bar-battery-charging .bc-system-bar-battery-fill
{
  background: #34c759;
}

.bc-system-bar .bc-system-bar-battery-bolt
{
  position: relative;
  color: #ffffff;
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, 0.6));
}
</style>
