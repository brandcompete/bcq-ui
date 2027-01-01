<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.platform" v-model:value="config.platform" label="platform" :items="mapToDropdownArray(config.platforms)" :visible-items="config.platforms.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.theme" v-model:value="config.theme" label="theme" :items="mapToDropdownArray(config.themes)" :visible-items="config.themes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="colorItems.length" :items="colorItems" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.signal" v-model:value="config.signal" label="signal" :items="mapToDropdownArray(config.signals)" :visible-items="config.signals.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.battery" v-model:value="config.battery" label="battery" :items="mapToDropdownArray(config.batteries)" :visible-items="config.batteries.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.title" label="title" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.buttons" label="buttons" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.buttonsInteractive" label="buttons-interactive" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.maximized" label="maximized" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.wifi" label="wifi" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.charging" label="charging" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['system-bar-demo-stage', 'p-3']">
          <div v-if="windowState === 'closed'" :class="['system-bar-demo-closed', 'text-center']">
            <code-chunk>@close</code-chunk>
            <bc-btn :class="['mt-2']" :color="config.color[0] === 'none' ? 'primary' : config.color[0]" @click="windowState = 'normal'">reopen</bc-btn>
          </div>
          <div v-else :class="['system-bar-demo-frame', `system-bar-demo-frame-${platform}`, config.maximized && !isMobile ? 'system-bar-demo-frame-maximized' : null]">
            <bc-system-bar
              :platform="platform"
              :theme="config.theme[0]"
              :color="config.color[0] === 'none' ? null : config.color[0]"
              :variant="config.variant[0]"
              :title="config.title && !isMobile ? 'Becquerel UI' : null"
              :buttons="config.buttons"
              :buttons-interactive="config.buttonsInteractive"
              :maximized="config.maximized"
              :signal="parseInt(config.signal[0], 10)"
              :battery="parseInt(config.battery[0], 10)"
              :wifi="config.wifi"
              :charging="config.charging"
              @close="onClose"
              @minimize="onMinimize"
              @maximize="onMaximize" />
            <div v-show="windowState !== 'minimized'" :class="['system-bar-demo-content']" aria-hidden="true">
              <span v-for="line in 6" :key="line" :class="['system-bar-demo-line']" :style="{ width: `${100 - (line % 3) * 18}%` }" />
            </div>
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['system-bar-demo-showcase', 'p-3']">
          <div :class="['system-bar-demo-desktop']">
            <div :class="['system-bar-demo-window']">
              <bc-system-bar platform="macos" title="Becquerel — Release Notes" />
              <div :class="['system-bar-demo-window-body']">
                <div :class="['system-bar-demo-sidebar']" aria-hidden="true">
                  <span v-for="line in 5" :key="line" :class="['system-bar-demo-line']" />
                </div>
                <div :class="['system-bar-demo-window-text']">
                  <strong>3.16.1</strong>
                  <p>bc-knob: dragging a knob on a touch screen no longer opens or closes the sidebars.</p>
                </div>
              </div>
            </div>
            <div :class="['system-bar-demo-window']">
              <bc-system-bar platform="windows">
                <template v-slot:left>
                  <bc-icon name="radioactive" :size="1.2" />
                </template>
                <span :class="['system-bar-demo-windows-title']">notes.txt — Becquerel Editor</span>
              </bc-system-bar>
              <div :class="['system-bar-demo-window-text', 'system-bar-demo-mono']">
                <p>TODO: circular progress</p>
                <p>TODO: chat message</p>
              </div>
            </div>
          </div>
          <div :class="['system-bar-demo-phones']">
            <div v-for="phone in config.phones" :key="phone.platform" :class="['system-bar-demo-phone', `system-bar-demo-phone-${phone.platform}`]">
              <div :class="['system-bar-demo-screen']">
                <bc-system-bar :platform="phone.platform" :time="phone.time" :battery="phone.battery" :signal="phone.signal" :charging="phone.charging" theme="dark" :height="phone.platform === 'ios' ? 54 : 34">
                  <span :class="[`system-bar-demo-camera-${phone.platform}`]" aria-hidden="true" />
                </bc-system-bar>
                <div :class="['system-bar-demo-app']">
                  <strong :class="['system-bar-demo-app-title']">{{ phone.title }}</strong>
                  <span v-for="card in 3" :key="card" :class="['system-bar-demo-app-card']" aria-hidden="true" />
                </div>
              </div>
            </div>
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
  name: 'PageBcSystemBar',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the demo window reacts to the buttons: normal, minimized (content hidden) or closed
      windowState: 'normal'
    }
  },
  computed: {
    platform () {
      return this.config.platform[0]
    },
    isMobile () {
      return ['ios', 'android'].includes(this.platform)
    },
    colorItems () {
      return this.mapToDropdownArray(['none', ...this.getUiColors])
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
    onClose () {
      this.windowState = 'closed'
      this.log('@close', 'bc-system-bar')
    },
    onMinimize () {
      this.windowState = this.windowState === 'minimized' ? 'normal' : 'minimized'
      this.log('@minimize', 'bc-system-bar')
    },
    onMaximize () {
      this.config.maximized = !this.config.maximized
      this.windowState = 'normal'
      this.log('@maximize', 'bc-system-bar')
    }
  }
}
</script>
<style>
.system-bar-demo-stage
{
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 22rem;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(95, 139, 239, 0.25), rgba(66, 211, 146, 0.25));
}

.system-bar-demo-closed
{
  align-self: center;
}

.system-bar-demo-frame
{
  width: 100%;
  max-width: 34rem;
  overflow: hidden;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.12), 0 12px 32px rgba(0, 0, 0, 0.25);
  transition: max-width 0.2s ease;
}

.system-bar-demo-frame.system-bar-demo-frame-windows
{
  border-radius: 8px;
}

.system-bar-demo-frame.system-bar-demo-frame-maximized
{
  max-width: 100%;
  border-radius: 0;
}

.system-bar-demo-frame.system-bar-demo-frame-ios,
.system-bar-demo-frame.system-bar-demo-frame-android
{
  max-width: 20rem;
  border-radius: 2rem;
  box-shadow: 0 0 0 10px #111111, 0 12px 32px rgba(0, 0, 0, 0.35);
  margin: 10px 0;
}

.system-bar-demo-content
{
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 1.25rem;
}

.system-bar-demo-frame-ios .system-bar-demo-content,
.system-bar-demo-frame-android .system-bar-demo-content
{
  min-height: 26rem;
}

.system-bar-demo-line
{
  display: block;
  height: 10px;
  border-radius: 5px;
  background: rgba(127, 127, 127, 0.22);
}

.bc-app-theme-dark .system-bar-demo-frame,
.bc-app-theme-dark .system-bar-demo-window
{
  background: #1e1e1e;
}

/* the showcase: two desktop windows and two phones */
.system-bar-demo-showcase
{
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  align-items: center;
  border-radius: 8px;
  background: linear-gradient(160deg, #2b3a67, #1a6e5a);
}

.system-bar-demo-desktop
{
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.system-bar-demo-window
{
  overflow: hidden;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.2), 0 16px 40px rgba(0, 0, 0, 0.35);
}

.system-bar-demo-window:nth-child(2)
{
  width: 85%;
  margin-left: auto;
  border-radius: 8px;
}

.system-bar-demo-window-body
{
  display: flex;
}

.system-bar-demo-sidebar
{
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 30%;
  padding: 1rem;
  background: rgba(127, 127, 127, 0.08);
}

.system-bar-demo-window-text
{
  flex: 1;
  padding: 1rem;
  font-size: 0.875rem;
}

.system-bar-demo-window-text p
{
  margin: 0.5rem 0 0;
}

.system-bar-demo-mono
{
  font-family: Consolas, 'Cascadia Mono', monospace;
}

.system-bar-demo-windows-title
{
  margin-left: 0.25rem;
}

.system-bar-demo-phones
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.25rem;
}

.system-bar-demo-phone
{
  width: 16rem;
  flex-shrink: 0;
  padding: 7px;
  border-radius: 2rem;
  background: #0d0d0d;
  box-shadow: 0 0 0 2px #3a3a3a, 0 16px 40px rgba(0, 0, 0, 0.45);
}

.system-bar-demo-phone-android
{
  border-radius: 1.5rem;
}

.system-bar-demo-screen
{
  overflow: hidden;
  height: 22rem;
  border-radius: 1.6rem;
  background: #000000;
  color: #ffffff;
}

.system-bar-demo-phone-android .system-bar-demo-screen
{
  border-radius: 1.1rem;
  background: #1d1b20;
}

/* the phones are narrow: tighter padding, smaller text */
.system-bar-demo-screen .bc-system-bar
{
  font-size: 0.75rem;
  padding: 0 0.625rem;
}

.system-bar-demo-camera-ios
{
  display: block;
  width: 3.25rem;
  height: 1.25rem;
  border-radius: 1rem;
  background: #000000;
  box-shadow: 0 0 0 1px #1a1a1a;
}

.system-bar-demo-camera-android
{
  display: block;
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: #000000;
  box-shadow: 0 0 0 2px #2a2a2a;
}

.system-bar-demo-app
{
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 0.5rem 0.875rem;
}

.system-bar-demo-app-title
{
  font-size: 1.375rem;
}

.system-bar-demo-app-card
{
  display: block;
  height: 4.5rem;
  border-radius: 0.875rem;
  background: rgba(255, 255, 255, 0.1);
}

.system-bar-demo-phone-android .system-bar-demo-app-card
{
  background: rgba(208, 188, 255, 0.14);
}
</style>
