<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.distance" label="distance (px)" :items="mapToDropdownArray(config.distances)" :visible-items="config.distances.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.maxDistance" label="max-distance (px)" :items="mapToDropdownArray(config.maxDistances)" :visible-items="config.maxDistances.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.mousePull" label="mouse-pull" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-btn size="sm" :disabled="config.disabled" @click="triggerAll">
                <bc-icon :name="$icons.reload" :size="1.1" :class="['mr-1']" />trigger()
              </bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['pull-to-refresh-demo-stage', 'p-3']">
          <div v-for="phone in phones" :key="phone.platform" :class="['pull-to-refresh-demo-phone', `pull-to-refresh-demo-phone-${phone.platform}`]">
            <div :class="['pull-to-refresh-demo-screen']">
              <bc-system-bar :platform="phone.platform" :time="phone.time" :battery="phone.battery" :height="phone.platform === 'ios' ? 50 : 32">
                <span :class="[`pull-to-refresh-demo-camera-${phone.platform}`]" aria-hidden="true" />
              </bc-system-bar>
              <div :class="['pull-to-refresh-demo-app-bar']">{{ phone.title }}</div>
              <div :class="['pull-to-refresh-demo-scroll']">
                <bc-pull-to-refresh
                  :ref="phone.platform"
                  v-model:refreshing="phone.refreshing"
                  :color="config.color[0]"
                  :distance="parseInt(config.distance[0], 10)"
                  :max-distance="parseInt(config.maxDistance[0], 10)"
                  :mouse-pull="config.mousePull"
                  :disabled="config.disabled"
                  @refresh="onRefresh(phone, $event)">
                  <template v-if="phone.customIndicator" v-slot:indicator="{ progress, ready, refreshing }">
                    <span :class="['pull-to-refresh-demo-indicator']">
                      <bc-icon v-if="refreshing" name="loading" :size="1.1" :class="['animate-spin']" />
                      <bc-icon v-else name="arrow-down" :size="1.1" :style="{ transform: `rotate(${ready ? 180 : 0}deg)`, opacity: progress }" :class="['pull-to-refresh-demo-indicator-arrow']" />
                      {{ refreshing ? 'Refreshing…' : ready ? 'Release to refresh' : 'Pull to refresh' }}
                    </span>
                  </template>
                  <ul :class="['pull-to-refresh-demo-list']">
                    <li v-for="message in phone.messages" :key="message.id" :class="['pull-to-refresh-demo-message', 'select-none', message.fresh ? 'pull-to-refresh-demo-message-fresh' : null]">
                      <span :class="['pull-to-refresh-demo-avatar']" :style="{ background: message.color }" aria-hidden="true">{{ message.from[0] }}</span>
                      <span :class="['pull-to-refresh-demo-message-text']">
                        <strong :class="['truncate']">{{ message.from }}</strong>
                        <span :class="['truncate', 'opacity-70']">{{ message.subject }}</span>
                      </span>
                      <span :class="['pull-to-refresh-demo-time', 'opacity-50']">{{ message.time }}</span>
                    </li>
                  </ul>
                </bc-pull-to-refresh>
              </div>
            </div>
            <bc-container :class="['text-center', 'mt-3']">
              <code-chunk>v-model:refreshing: {{ phone.refreshing }}</code-chunk>
            </bc-container>
          </div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['p-3']">
          <div :class="['pull-to-refresh-demo-feed']">
            <div :class="['pull-to-refresh-demo-feed-header']">
              <bc-icon name="earth" :size="1.4" />
              <span :class="['pull-to-refresh-demo-feed-title']">
                <strong>Earthquakes, past day</strong>
                <span :class="['opacity-70']">Magnitude 2.5+, live from the USGS feed</span>
              </span>
              <bc-btn size="sm" variant="ghost" :aria-label="'Refresh'" :title="'Refresh'" :disabled="quakes.refreshing" @click="$refs.quakes.trigger()">
                <bc-icon :name="$icons.reload" :size="1.2" />
              </bc-btn>
            </div>
            <div :class="['pull-to-refresh-demo-feed-scroll']">
              <bc-pull-to-refresh ref="quakes" v-model:refreshing="quakes.refreshing" :color="config.color[0]" :mouse-pull="config.mousePull" :disabled="config.disabled" @refresh="loadQuakes">
                <bc-alert v-if="quakes.error" color="danger" variant="soft" :dismissible="false" :class="['m-2']">
                  Could not load the feed ({{ quakes.error }}). Pull to try again.
                </bc-alert>
                <p v-else-if="!quakes.items.length" :class="['p-3', 'm-0', 'text-center', 'opacity-70']">Loading…</p>
                <ul :class="['pull-to-refresh-demo-list']">
                  <li v-for="quake in quakes.items" :key="quake.id" :class="['pull-to-refresh-demo-quake', 'select-none', quakes.newIds.includes(quake.id) ? 'pull-to-refresh-demo-message-fresh' : null]">
                    <span :class="['pull-to-refresh-demo-magnitude', magnitudeClass(quake.mag)]">{{ quake.mag.toFixed(1) }}</span>
                    <span :class="['pull-to-refresh-demo-message-text']">
                      <a :href="quake.url" target="_blank" rel="noopener" :class="['truncate']">{{ quake.place }}</a>
                      <span :class="['opacity-70']">{{ timeAgo(quake.time) }}<template v-if="quake.tsunami"> · tsunami warning</template></span>
                    </span>
                    <span v-if="quakes.newIds.includes(quake.id)" :class="['pull-to-refresh-demo-new']">new</span>
                  </li>
                </ul>
              </bc-pull-to-refresh>
            </div>
            <div :class="['pull-to-refresh-demo-feed-footer', 'opacity-70']">
              <span>{{ quakes.items.length }} earthquakes</span>
              <span v-if="quakes.updated">updated {{ quakes.updated.toLocaleTimeString() }}<template v-if="quakes.loads > 1"> · {{ quakes.newIds.length }} new since the last refresh</template></span>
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

// how long the fake refresh takes
const LOADING_TIME = 1500
// the USGS live feed (free, no key, updated every minute): magnitude 2.5+ earthquakes of the past day
const MIN_REFRESH_TIME = 800
const QUAKES_FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'

export default {
  name: 'PageBcPullToRefresh',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      phones: [],
      // the next new message's index in config.newMessages
      nextMessage: 0,
      messageId: 0,
      quakes: {
        items: [],
        // the ids that weren't there before the last refresh
        newIds: [],
        updated: null,
        error: null,
        loads: 0,
        refreshing: false
      },
      // "5 minutes ago", re-rendered every 30 seconds
      now: Date.now(),
      clock: null
    }
  },
  mounted () {
    this.init()
    this.clock = setInterval(() => {
      this.now = Date.now()
    }, 30000)
  },
  beforeUnmount () {
    clearInterval(this.clock)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        // the feed loads once on opening, through the component, so the first load shows the indicator too
        this.$nextTick(() => this.$refs.quakes.trigger())
        this.phones = data.config.phones.map(phone => ({
          ...phone,
          refreshing: false,
          messages: data.config.messages.map(message => ({ ...message, id: ++this.messageId }))
        }))
      })
    },
    // the iPhone ends the refresh with the done callback, the Android phone by setting v-model:refreshing to false
    onRefresh (phone, done) {
      this.log('@refresh', 'bc-pull-to-refresh', phone.platform)
      setTimeout(() => {
        const pool = this.config.newMessages
        const message = pool[this.nextMessage % pool.length]
        this.nextMessage++
        phone.messages.forEach(item => {
          item.fresh = false
        })
        phone.messages.unshift({ ...message, time: 'now', fresh: true, id: ++this.messageId })
        if (phone.platform === 'ios') {
          done()
        } else {
          phone.refreshing = false
        }
      }, LOADING_TIME)
    },
    // the refresh event's done callback ends the refresh whether the request worked or not
    loadQuakes (done) {
      this.log('@refresh', 'bc-pull-to-refresh', 'USGS feed')
      const known = new Set(this.quakes.items.map(quake => quake.id))
      // the feed answers in a blink: the refresh stays visible a moment, so it is clear something happened
      const minimum = new Promise(resolve => setTimeout(resolve, MIN_REFRESH_TIME))
      fetch(QUAKES_FEED, { cache: 'no-store' })
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => {
          const items = data.features.map(feature => ({ id: feature.id, ...feature.properties })).sort((a, b) => b.time - a.time)
          this.quakes.newIds = this.quakes.loads ? items.filter(quake => !known.has(quake.id)).map(quake => quake.id) : []
          this.quakes.items = items
          this.quakes.updated = new Date()
          this.quakes.error = null
          this.quakes.loads++
          this.now = Date.now()
        })
        .catch(error => {
          this.quakes.error = error.message
        })
        .then(() => minimum)
        .then(done)
    },
    timeAgo (time) {
      const minutes = Math.round((time - this.now) / 60000)
      const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
      return Math.abs(minutes) < 60 ? format.format(minutes, 'minute') : format.format(Math.round(minutes / 60), 'hour')
    },
    magnitudeClass (magnitude) {
      return magnitude >= 5 ? 'bg-danger-soft' : magnitude >= 4 ? 'bg-caution-soft' : 'bg-success-soft'
    },
    triggerAll () {
      this.phones.forEach(phone => {
        this.$refs[phone.platform][0].trigger()
      })
    }
  }
}
</script>
<style>
.pull-to-refresh-demo-stage
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2rem;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(95, 139, 239, 0.25), rgba(66, 211, 146, 0.25));
}

.pull-to-refresh-demo-phone
{
  width: 18rem;
  max-width: 100%;
}

.pull-to-refresh-demo-screen
{
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 34rem;
  border-radius: 2.25rem;
  background: #ffffff;
  color: #000000;
  box-shadow: 0 0 0 8px #111111, 0 0 0 10px #3a3a3a, 0 16px 40px rgba(0, 0, 0, 0.35);
}

.pull-to-refresh-demo-phone-android .pull-to-refresh-demo-screen
{
  border-radius: 1.5rem;
  background: #f3edf7;
}

/* the phones follow the app theme, as their system bars do */
.bc-app-theme-dark .pull-to-refresh-demo-screen
{
  background: #000000;
  color: #ffffff;
}

.bc-app-theme-dark .pull-to-refresh-demo-phone-android .pull-to-refresh-demo-screen
{
  background: #1d1b20;
}

.bc-app-theme-dark .pull-to-refresh-demo-message
{
  border-bottom-color: rgba(255, 255, 255, 0.08);
  background: #1c1c1e;
}

/* the earthquake feed */
.pull-to-refresh-demo-feed
{
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(127, 127, 127, 0.25);
  border-radius: 12px;
}

.pull-to-refresh-demo-feed-header,
.pull-to-refresh-demo-feed-footer
{
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
}

.pull-to-refresh-demo-feed-header
{
  border-bottom: 1px solid rgba(127, 127, 127, 0.25);
}

.pull-to-refresh-demo-feed-footer
{
  justify-content: space-between;
  border-top: 1px solid rgba(127, 127, 127, 0.25);
  font-size: 0.8125rem;
}

.pull-to-refresh-demo-feed-title
{
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  font-size: 0.875rem;
}

.pull-to-refresh-demo-feed-scroll
{
  height: 26rem;
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

.pull-to-refresh-demo-quake
{
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  border-bottom: 1px solid rgba(127, 127, 127, 0.15);
  font-size: 0.875rem;
}

.pull-to-refresh-demo-quake a
{
  color: inherit;
}

.pull-to-refresh-demo-magnitude
{
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  font-weight: 700;
}

.pull-to-refresh-demo-new
{
  flex-shrink: 0;
  padding: 0.125rem 0.5rem;
  border-radius: 1rem;
  background: rgba(66, 211, 146, 0.25);
  font-size: 0.75rem;
}

.pull-to-refresh-demo-screen .bc-system-bar
{
  flex-shrink: 0;
  padding: 0 1.25rem;
}

.pull-to-refresh-demo-camera-ios
{
  display: block;
  width: 5.5rem;
  height: 1.5rem;
  border-radius: 1rem;
  background: #000000;
}

.pull-to-refresh-demo-camera-android
{
  display: block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  background: #000000;
}

.pull-to-refresh-demo-app-bar
{
  flex-shrink: 0;
  padding: 0.25rem 1rem 0.5rem;
  font-size: 1.75rem;
  font-weight: 700;
}

.pull-to-refresh-demo-phone-android .pull-to-refresh-demo-app-bar
{
  font-size: 1.375rem;
  font-weight: 500;
}

/* the app's scroll container: pulls stop here instead of scrolling the page (overscroll-behavior) */
.pull-to-refresh-demo-scroll
{
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
}

.pull-to-refresh-demo-list
{
  margin: 0;
  padding: 0;
  list-style: none;
  background: inherit;
}

.pull-to-refresh-demo-message
{
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.07);
  background: #ffffff;
  font-size: 0.875rem;
  transition: background-color 1s ease;
}

.pull-to-refresh-demo-message.pull-to-refresh-demo-message-fresh
{
  animation: pull-to-refresh-demo-fresh 1.5s ease;
}

@keyframes pull-to-refresh-demo-fresh
{
  from
  {
    background-color: rgba(66, 211, 146, 0.35);
  }
}

.pull-to-refresh-demo-avatar
{
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  color: #ffffff;
  font-weight: 600;
}

.pull-to-refresh-demo-message-text
{
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.pull-to-refresh-demo-time
{
  flex-shrink: 0;
  align-self: flex-start;
  font-size: 0.75rem;
}

.pull-to-refresh-demo-indicator
{
  display: flex;
  align-items: center;
  gap: 0.375rem;
  height: 2.5rem;
  color: rgba(0, 0, 0, 0.6);
  font-size: 0.8125rem;
}

.bc-app-theme-dark .pull-to-refresh-demo-indicator
{
  color: rgba(255, 255, 255, 0.7);
}

.pull-to-refresh-demo-indicator-arrow
{
  transition: transform 0.2s ease;
}
</style>
