<template>
  <bc-container :class="componentCssClasses">
    <bc-table-layout y-align="middle">
      <bc-table-layout-row>
        <bc-table-layout-cell :class="['w-full', 'relative']">
          <bc-speed-dial @item-click="onItemClick" v-if="!expanded" color="secondary" position="absolute" direction="up" show-labels :label="getLang.share" :items="SocialBarServices" :class="['-mt-1', '-ml-2']" />
          <bc-card v-else>
            <bc-card-text>
              <bc-checkbox size="xs" v-model:checked="clearOnRoutePath" :label="getLang.clearConsoleOnPathChange" :block="false" />
            </bc-card-text>
          </bc-card>
        </bc-table-layout-cell>
        <bc-table-layout-cell :class="['white-space-nowrap']">
          <template v-if="expanded">
            <bc-icon :name="wrapIcon" :class="['ml-2', buttonsCssClasses]" :title="getLang.consoleWrap(wrap)" @click="wrap = !wrap" />
            <bc-icon :name="$icons.cancel" :class="['m-2', buttonsCssClasses]" @click="init" :title="getLang.clearConsole" />
          </template>
          <span v-else @click="toggleConsole" :class="labelCssClasses" :title="getLang.toggleConsole(expanded)" v-text="getLang.toggleConsole(expanded)" />
          <bc-badge v-model:visible="chip" :icon="$icons.bell" color="success">
            <bc-icon :name="toggleConsoleIcon" :class="buttonsCssClasses" @click="toggleConsole" :title="getLang.toggleConsole(expanded)" />
          </bc-badge>
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <bc-card :class="['mt-2']" v-if="expanded">
      <bc-card-text overflow="auto" :style="consoleStyle" :padding="[]">
        <ul :class="[messages.length > 1 ? 'mb-1' : null]">
          <li v-for="(message, index) in messages" :key="message.id" :class="[`${baseCss}-message`]">
            <bc-container :class="consoleOutputCssClasses">
              <template v-for="(part, partIndex) in message.parts" :key="partIndex">
                <bc-json-viewer v-if="part.isObject" :data="part.value" :line-numbers="false" :expand-depth="part.depth" :wrap="wrap" size="xs" :aria-label="message.title" :class="[`${baseCss}-object`]" />
                <code v-else :class="part.cssClasses" :style="part.style">{{ part.value }}</code>
              </template>
            </bc-container>
            <bc-divider v-if="index < messages.length - 1" />
          </li>
        </ul>
      </bc-card-text>
    </bc-card>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import SocialBarServices from '@/helpers/social-bar-services.js'

// objects with more keys (or items) are logged closed: the console is only a few lines high
const MAX_OPEN_KEYS = 5

export default {
  name: 'PageConsole',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      SocialBarServices,
      messages: [],
      nextId: 0,
      chip: false,
      wrap: false,
      expanded: false,
      clearOnRoutePath: true,
      baseCss: 'page-console',
    }
  },
  props: {
    maxHeight: {
      type: String,
      default: '158px'
    }
  },
  computed: {
    labelCssClasses () {
      return [
        'mr-2',
        'text-xs',
        'uppercase',
        'small-caps',
        'select-none',
        'align-middle',
        'inline-block',
        'font-semibold',
        this.buttonsCssClasses
      ]
    },
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    wrapIcon () {
      return this.$icons[this.wrap ? 'wrap' : 'wrapDisabled']
    },
    consoleOutputCssClasses () {
      return [
        `${this.baseCss}-line`,
        this.wrap ? `${this.baseCss}-line-wrap` : 'white-space-nowrap',
        'p-1'
      ]
    },
    buttonsCssClasses () {
      return [
        'cursor-pointer',
        'opacity-50',
        'hover:opacity-100',
        'transition-opacity',
        'transition-duration-300'
      ]
    },
    consoleStyle () {
      return {
        height: this.maxHeight
      }
    },
    toggleConsoleIcon () {
      return this.$icons[this.expanded ? 'chevronDown' : 'console']
    }
  },
  watch: {
    expanded () {
      if (this.expanded) {
        this.chip = false
      }
      if (!this.messages.length) {
        this.welcome()
      }
    },
    '$route.path' () {
      if (this.clearOnRoutePath) {
        this.init()
      }
    }
  },
  created () {
    this.bind()
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.messages = []
      if (this.expanded) {
        this.welcome()
      }
      this.objectToStyle({
        color: 'red',
        background: 'lime'
      })
    },
    onItemClick ($event) {
      const width = 800
      const height = 600
      const left = (screen.width / 2) - (width / 2)
      const top = (screen.height / 2) - (height / 2)
      return window.open($event.url(), '_share', `width=${width}, height=${height}, top=${top}, left=${left}, toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no`)
    },
    welcome () {
      const config = this.getConfig
      // collapsed: one line, so the first real messages stay in view
      this.emit('page-console:message', {
        ...this.buildConsoleArguments(config.appName.toLowerCase(), {ready: true}, config.version),
        collapsed: true
      })
    },
    toggleConsole () {
      const main = document.querySelector('main')
      this.expanded = !this.expanded
      main.classList[this.expanded ? 'add' : 'remove']('mb-4')
      main.style.paddingBottom = this.expanded ? this.maxHeight : 'unset'
    },
    bind () {
      this.$emitter.on('page-console:message', data => {
        this.messages.push(this.format(data))
        this.chip = !this.expanded
        this.$nextTick(() => {
          this.scrollToElement(`.${this.baseCss}-message:last-of-type`, null)
        })
      })
    },
    // event payloads may hold a component instance (e.g. bc-lazy-image's component) or an element: stringifying them
    // would enumerate the instance's keys, which Vue warns about, so they are logged by name
    replaceInstances (key, value) {
      if (value && typeof value === 'object') {
        if (value.$ && typeof value.$.uid === 'number') {
          return `[${value.$options.name || 'component'} instance]`
        }
        if (typeof Element !== 'undefined' && value instanceof Element) {
          return `[${value.tagName.toLowerCase()} element]`
        }
      }
      return value
    },
    // a message: its parts are text or objects, shown in a bc-json-viewer
    format (data) {
      return {
        id: this.nextId++,
        title: data.args.filter(arg => typeof arg === 'string').slice(0, 2).join(' '),
        parts: data.args.map((arg, index) => this.formatPart(arg, index, data.collapsed))
      }
    },
    formatPart (arg, index, collapsed) {
      if (arg && typeof arg === 'object') {
        try {
          // a copy: the object as it was when it was logged, demos go on changing theirs
          const value = JSON.parse(JSON.stringify(arg, this.replaceInstances))
          if (value && typeof value === 'object') {
            return { isObject: true, value, depth: collapsed || Object.keys(value).length > MAX_OPEN_KEYS ? 0 : 1 }
          }
          return this.formatPart(value, index)
        } catch {
          return this.formatPart('[object Object]', index)
        }
      }
      return {
        value: String(arg),
        style: this.isStringHex(arg) ? { color: arg } : null,
        cssClasses: [
          typeof arg,
          // the event's name, then the component's
          index === 0 ? `${this.baseCss}-event` : null,
          index === 1 && String(arg).includes('bc-') ? `${this.baseCss}-tag` : null,
          String(arg).includes('bc-') ? 'font-semibold' : null
        ]
      }
    }
  }
}
</script>
<style>
/* the share dial's services in their brand colors (email keeps the theme's) */
.page-console .bc-btn.social-share-x
{
  background: rgb(0, 0, 0);
  color: rgb(255, 255, 255);
}

.bc-app-theme-dark .page-console .bc-btn.social-share-x
{
  background: rgb(255, 255, 255);
  color: rgb(0, 0, 0);
}

.page-console .bc-btn.social-share-facebook
{
  background: rgb(8, 102, 255);
  color: rgb(255, 255, 255);
}

.page-console .bc-btn.social-share-pinterest
{
  background: rgb(230, 0, 35);
  color: rgb(255, 255, 255);
}

.page-console .bc-btn.social-share-linkedin
{
  background: rgb(10, 102, 194);
  color: rgb(255, 255, 255);
}

.page-console .bc-btn.social-share-reddit
{
  background: rgb(255, 69, 0);
  color: rgb(255, 255, 255);
}

.page-console .bc-btn.social-share-whatsapp
{
  background: rgb(37, 211, 102);
  color: rgb(255, 255, 255);
}

.page-console .page-console-message code
{
  font-size: 0.9em;
}

.page-console .page-console-line
{
  display: flex;
  align-items: flex-start;
  gap: 0.75em;
}

/* the lines of a text field's or editor's value stay lines */
.page-console .page-console-line-wrap code
{
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.page-console .page-console-line code
{
  line-height: 1.6;
}

/* a long object scrolls with the console, not by itself */
.page-console .page-console-object
{
  flex: 0 0 auto;
  overflow: visible;
}

.page-console .page-console-line-wrap .page-console-object
{
  flex: 0 1 auto;
  min-width: 0;
}

/* long values wrap, the names before them stay whole */
.page-console .page-console-event,
.page-console .page-console-tag
{
  flex: 0 0 auto;
}

.page-console .number,
.page-console .boolean
{
  color: #8e76eb;
}

.page-console .page-console-event
{
  opacity: .75;
}

.page-console .page-console-event::before
{
  content: "\232A\0020";
  color: #a1a2ff;
  font-weight: bolder;
}

.page-console .page-console-tag::before
{
  content: "<";
}

.page-console .page-console-tag::after
{
  content: " />";
}

.page-console .page-console-tag::before,
.page-console .page-console-tag::after
{
  opacity: .5;
}
</style>
