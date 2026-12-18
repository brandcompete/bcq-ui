<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <bc-grid :class="['p-2']">
          <!-- sending: the library's events and one of your own -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-3']">Emit</h3>
            <!-- loading while what the event started is shown (the snackbar, the notification, the pretend request) -->
            <bc-container :class="['flex', 'flex-column', 'gap-2', 'mb-4']">
              <bc-btn variant="soft" icon-left="message-text-outline" :loading="busy.snackbar" block @click="showSnackbar">bc-snackbar:message</bc-btn>
              <bc-btn variant="soft" icon-left="bell-outline" :loading="busy.notification" block @click="showNotification">bc-notification</bc-btn>
              <bc-btn variant="soft" icon-left="cloud-download-outline" :loading="busy.request" block @click="runRequest">bc-ajax-bar:start / stop</bc-btn>
              <bc-btn variant="soft" icon-left="tooltip-outline" block @mouseenter="showTooltip" @mouseleave="hideTooltip" @focus="showTooltip" @blur="hideTooltip">bc-tooltip:show / hide</bc-btn>
            </bc-container>
            <bc-container :class="['flex', 'align-items-end', 'gap-2']">
              <bc-text-field v-model:value="customEvent" label="Your own event" :class="['flex-grow-1']" @keydown.enter="emitCustom" />
              <bc-btn icon-left="send" :disabled="!customEvent" @click="emitCustom">Emit</bc-btn>
            </bc-container>
            <bc-container :class="['flex', 'align-items-center', 'gap-3', 'mt-3']">
              <bc-switcher v-model:checked="listening" :label="`on('${listenedEvent}')`" />
              <span :class="['text-sm', 'opacity-70']">received {{ received }} {{ received === 1 ? 'time' : 'times' }}</span>
            </bc-container>
            <p :class="['text-xs', 'opacity-70', 'mt-3', 'mb-0']">The switcher adds and removes a listener for the event in the field, as it was when switched on.</p>
          </bc-grid-col>
          <!-- receiving: every event through the '*' wildcard -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-container :class="['flex', 'align-items-center', 'justify-content-between', 'mb-3']">
              <h3 :class="['text-base', 'font-semibold', 'm-0']">on('*'): every event</h3>
              <bc-btn variant="ghost" size="sm" icon-left="delete-outline" :disabled="!events.length" @click="events = []">Clear</bc-btn>
            </bc-container>
            <ol :class="['event-bus-log', 'm-0', 'p-0', 'overflow-y-auto', 'text-sm']" role="log" aria-label="Events">
              <li v-for="entry in events" :key="entry.id" :class="['py-1']">
                <span :class="['opacity-50']">{{ entry.time }}</span>
                <span :class="['font-semibold', 'mx-2']">{{ entry.type }}</span>
                <span :class="['opacity-70']">{{ entry.data }}</span>
              </li>
              <li v-if="!events.length" :class="['opacity-50', 'py-1']">Nothing yet: emit something, hover the tooltip button or open another page from the sidebar (the ajax bar's events).</li>
            </ol>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// the newest entries kept in the log
const LOG_SIZE = 50
// the event this.log() sends to the page console (src/mixins/methods.js)
const PAGE_CONSOLE_EVENT = 'page-console:message'

// the event's data on one line: elements, events and components by name, objects without loops
function describe (data) {
  if (data === undefined) {
    return ''
  }
  const seen = new WeakSet()
  try {
    return JSON.stringify(data, (key, value) => {
      if (typeof value === 'function') {
        return 'ƒ'
      }
      if (typeof Element !== 'undefined' && value instanceof Element) {
        return `<${value.tagName.toLowerCase()}>`
      }
      if (typeof Event !== 'undefined' && value instanceof Event) {
        return `${value.constructor.name}(${value.type})`
      }
      if (value && typeof value === 'object') {
        if ('$el' in value) {
          return '[component]'
        }
        if (seen.has(value)) {
          return '[circular]'
        }
        seen.add(value)
      }
      return value
    })
  } catch (error) {
    return String(data)
  }
}

export default {
  name: 'PageBcEventBus',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      events: [],
      eventCount: 0,
      customEvent: 'my-app:saved',
      listening: true,
      listenedEvent: 'my-app:saved',
      received: 0,
      // the buttons loading while their event's effect lasts
      busy: {
        snackbar: false,
        notification: false,
        request: false
      }
    }
  },
  watch: {
    listening (value) {
      if (value) {
        this.listenedEvent = this.customEvent
        this.received = 0
        this.$emitter.on(this.listenedEvent, this.onCustomEvent)
      } else {
        this.$emitter.off(this.listenedEvent, this.onCustomEvent)
      }
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.$emitter.off('*', this.onAnyEvent)
    this.$emitter.off(this.listenedEvent, this.onCustomEvent)
    Object.values(this.busyTimers || {}).forEach(clearTimeout)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
      this.$emitter.on('*', this.onAnyEvent)
      this.$emitter.on(this.listenedEvent, this.onCustomEvent)
    },
    onAnyEvent (type, data) {
      // the page console's own event: logging it would log the log again, forever
      if (type === PAGE_CONSOLE_EVENT) {
        return
      }
      this.log(`@${type}`, 'this.$emitter', data === undefined ? null : data)
      this.eventCount++
      this.events = [{
        id: this.eventCount,
        time: new Date().toLocaleTimeString(),
        type,
        data: describe(data)
      }, ...this.events].slice(0, LOG_SIZE)
    },
    onCustomEvent () {
      this.received++
    },
    emitCustom () {
      if (this.customEvent) {
        this.$emitter.emit(this.customEvent, { at: new Date().toISOString() })
      }
    },
    // the button named loads for the given time, then its spinner goes
    busyFor (name, milliseconds, done) {
      this.busyTimers = this.busyTimers || {}
      clearTimeout(this.busyTimers[name])
      this.busy[name] = true
      this.busyTimers[name] = setTimeout(() => {
        this.busy[name] = false
        if (done) {
          done()
        }
      }, milliseconds)
    },
    showSnackbar () {
      this.$emitter.emit('bc-snackbar:message', {
        message: 'Sent over this.$emitter',
        color: 'success',
        autoCloseDelay: 3000
      })
      this.busyFor('snackbar', 3000)
    },
    showNotification () {
      this.$emitter.emit('bc-notification', {
        title: 'Event bus',
        text: 'This notification came from this.$emitter.emit(\'bc-notification\', { ... })',
        icon: 'bell-outline',
        color: 'info',
        dismissible: true,
        autoCloseDelay: 5000
      })
      this.busyFor('notification', 5000)
    },
    // a pretend request of a second and a half
    runRequest () {
      this.$emitter.emit('bc-ajax-bar:start')
      this.busyFor('request', 1500, () => this.$emitter.emit('bc-ajax-bar:stop'))
    },
    showTooltip ($event) {
      this.$emitter.emit('bc-tooltip:show', {
        target: $event.currentTarget,
        content: 'Shown by this.$emitter.emit(\'bc-tooltip:show\', { target, content })',
        placement: 'top'
      })
    },
    hideTooltip () {
      this.$emitter.emit('bc-tooltip:hide')
    }
  }
}
</script>
<style>
.event-bus-log
{
  font-family: var(--font-family-monospace);
  height: 260px;
  list-style: none;
  overflow-wrap: anywhere;
}
</style>
