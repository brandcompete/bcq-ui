<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.thickness" v-model:value="config.height" label="height" :items="mapToDropdownArray(config.heights)" :visible-items="config.heights.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.position" v-model:value="config.position" label="position" :items="mapToDropdownArray(config.positions)" :visible-items="config.positions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.delay" v-model:value="config.skipDelay" label="skip-delay" :items="mapToDropdownArray(config.skipDelays)" :visible-items="config.skipDelays.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.animation" v-model:value="config.speed" label="speed" :items="mapToDropdownArray(config.speeds)" :visible-items="config.speeds.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.reversed" label="reversed" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- a small browser window: the bar sits in it (fixed off, driven through its methods, not the event bus) -->
        <bc-container :class="['ajax-bar-demo-window', 'relative', 'overflow-hidden', 'border-round-md', 'mb-3']">
          <bc-ajax-bar
            ref="bar"
            :fixed="false"
            :event-bus="false"
            :color="config.color[0]"
            :height="parseInt(config.height[0], 10)"
            :position="config.position[0]"
            :skip-delay="parseInt(config.skipDelay[0], 10)"
            :speed="parseInt(config.speed[0], 10)"
            :reversed="config.reversed"
            @start="onStart"
            @stop="onStop" />
          <div :class="['ajax-bar-demo-chrome', 'flex', 'align-items-center', 'px-2']" aria-hidden="true">
            <span v-for="dot in 3" :key="dot" :class="['ajax-bar-demo-dot', 'mr-1']" />
            <span :class="['ajax-bar-demo-address', 'ml-2', 'px-2', 'text-xs', 'opacity-70']">https://example.com/orders</span>
          </div>
          <div :class="['p-3']" aria-hidden="true">
            <div v-for="line in [70, 90, 55, 80]" :key="line" :class="['ajax-bar-demo-line', 'mb-2', 'border-round-sm']" :style="{ width: `${line}%` }" />
          </div>
          <div :class="['ajax-bar-demo-status', 'absolute', 'text-xs', 'px-2', 'py-1', 'border-round-sm']" role="status">
            {{ running ? `running: ${requests} request${requests === 1 ? '' : 's'}` : 'idle' }}
          </div>
        </bc-container>
        <bc-container :class="['text-center']">
          <bc-container :class="['mb-2']">
            <bc-btn size="sm" :class="['m-1']" @click="request(1500)">One request (1.5 s)</bc-btn>
            <bc-btn size="sm" :class="['m-1']" @click="parallel">Three parallel requests</bc-btn>
            <bc-btn size="sm" :class="['m-1']" @click="request(100)">A quick request (100 ms)</bc-btn>
          </bc-container>
          <bc-container>
            <bc-btn size="sm" variant="outline" :class="['m-1']" @click="call('start')">start()</bc-btn>
            <bc-btn size="sm" variant="outline" :class="['m-1']" @click="call('stop')">stop()</bc-btn>
            <bc-btn size="sm" variant="outline" :class="['m-1']" @click="call('increment', 10)">increment(10)</bc-btn>
            <bc-btn size="sm" variant="outline" :class="['m-1']" @click="call('set', 50)">set(50)</bc-btn>
            <bc-btn size="sm" variant="outline" :class="['m-1']" @click="call('done')">done()</bc-btn>
          </bc-container>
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
  name: 'PageBcAjaxBar',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      running: false,
      // the demo's own count of start() calls without a stop() yet
      requests: 0,
      timers: []
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.timers.forEach(timer => clearTimeout(timer))
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    call (method, argument) {
      const bar = this.$refs.bar
      if (method === 'start') {
        this.requests++
      } else if (method === 'stop') {
        this.requests = Math.max(0, this.requests - 1)
      } else if (method === 'done') {
        this.requests = 0
      }
      bar[method](argument)
      this.log(`${method}(${argument === undefined ? '' : argument})`, 'bc-ajax-bar')
    },
    // a fake request: start() now, stop() after the duration
    request (duration) {
      this.call('start')
      this.timers.push(setTimeout(() => {
        this.call('stop')
      }, duration))
    },
    parallel () {
      [1200, 2400, 3600].forEach(duration => this.request(duration))
    },
    onStart () {
      this.running = true
      this.log('@start', 'bc-ajax-bar')
    },
    onStop () {
      this.running = false
      this.log('@stop', 'bc-ajax-bar')
    }
  }
}
</script>
<style>
.ajax-bar-demo-window
{
  height: 220px;
  border: 1px solid var(--border-color-light);
  background: var(--bg-theme-light);
}

.bc-app-theme-dark .ajax-bar-demo-window
{
  border-color: var(--border-color-dark);
  background: var(--bg-theme-dark);
}

.ajax-bar-demo-chrome
{
  height: 32px;
  border-bottom: 1px solid var(--border-color-light);
  background: rgba(127, 127, 127, 0.08);
}

.bc-app-theme-dark .ajax-bar-demo-chrome
{
  border-bottom-color: var(--border-color-dark);
}

.ajax-bar-demo-dot
{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(127, 127, 127, 0.35);
}

.ajax-bar-demo-address
{
  flex: 1;
  border-radius: 999px;
  line-height: 20px;
  background: rgba(127, 127, 127, 0.12);
}

.ajax-bar-demo-line
{
  height: 12px;
  background: rgba(127, 127, 127, 0.15);
}

.ajax-bar-demo-status
{
  right: 8px;
  bottom: 12px;
  background: rgba(127, 127, 127, 0.15);
}
</style>
