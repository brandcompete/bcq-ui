<template>
  <div :class="componentCssClasses" :style="componentStyle">
    <!-- the name on the first message of a group; later ones say it to screen readers only -->
    <div v-if="showName" :class="[`${baseCss}-name`, `${baseCss}-indent`, 'text-xs', 'px-1', 'mb-1', 'opacity-70', 'truncate']">
      <slot name="name">{{ name }}</slot><span :class="['sr-only']">:</span>
    </div>
    <span v-else-if="senderName" :class="['sr-only']">{{ senderName }}:</span>
    <!-- the avatar and the bubbles in one row, so the avatar lines up with the last bubble -->
    <div :class="[`${baseCss}-row`, 'flex', 'align-items-end']">
      <!-- the avatar column: kept (empty) on grouped messages, so their bubbles line up; the avatar sits on the last -->
      <div v-if="hasAvatar" :class="[`${baseCss}-avatar`, 'flex', 'justify-content-center']">
        <template v-if="last">
          <slot name="avatar">
            <button v-if="isAvatarClickable" type="button" :aria-label="senderName" :title="senderName" :class="[`${baseCss}-avatar-button`, 'cursor-pointer']" @click="$emit('avatar-click', $event)">
              <bc-avatar v-bind="currentAvatarProps">{{ avatar ? null : initials }}</bc-avatar>
            </button>
            <bc-avatar v-else v-bind="currentAvatarProps">{{ avatar ? null : initials }}</bc-avatar>
          </slot>
        </template>
      </div>
      <div :class="[`${baseCss}-bubbles`, 'flex', 'flex-column', 'min-w-0']">
        <div v-if="$slots.default" :class="bubbleCssClasses(0, 1)">
          <slot />
        </div>
        <template v-else>
          <div v-for="(part, index) in parts" :key="index" :class="bubbleCssClasses(index, parts.length)">
            <div v-if="html" :class="[`${baseCss}-html`]" v-html="sanitize(part)" />
            <template v-else>{{ part }}</template>
          </div>
        </template>
      </div>
      <!-- reactions, copy, retry...: visible on hover and keyboard focus (always on touch screens) -->
      <div v-if="$slots.actions" :class="[`${baseCss}-actions`, 'flex', 'align-items-center', 'px-1']">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="hasMeta" :class="[`${baseCss}-meta`, `${baseCss}-indent`, 'flex', 'align-items-center', 'text-xs', 'px-1', 'mt-1']">
      <slot name="meta">
        <time v-if="formattedTime" :datetime="timeAttribute" :class="['opacity-70']">{{ formattedTime }}</time>
        <span v-if="status" :class="statusCssClasses">
          <bc-icon :name="statusIcon" :provider="iconProvider" />
          <span :class="['sr-only']">{{ currentLabels[status] }}</span>
        </span>
        <span v-if="status === 'error'" :class="[`${baseCss}-error-text`]" aria-hidden="true">{{ currentLabels.error }}</span>
        <button v-if="status === 'error'" type="button" :class="[`${baseCss}-retry`, 'cursor-pointer']" @click="$emit('retry', $event)">{{ currentLabels.retry }}</button>
      </slot>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { sanitizeHTML } from '../editor/sanitize.js'
import BcAvatar from '../avatar/avatar.vue'
import BcIcon from '../icon/icon.vue'
import { RADII } from './chat.js'

const DEFAULT_LABELS = {
  you: 'You',
  sending: 'Sending',
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
  error: 'Not sent',
  retry: 'Retry'
}
const DEFAULT_STATUS_ICONS = {
  sending: 'clock-outline',
  sent: 'check',
  delivered: 'check-all',
  read: 'check-all',
  error: 'alert-circle-outline'
}

// one message of a chat or comment thread; several in a row from one sender are a group (first/last)
export default {
  name: 'BcChatMessage',
  components: {
    BcAvatar,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('chat-message')
    }
  },
  emits: [
    'avatar-click',
    'retry'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.sent ? `${this.baseCss}-sent` : `${this.baseCss}-received`,
        this.hasAvatar ? `${this.baseCss}-with-avatar` : null,
        'flex',
        'flex-column',
        this.sent ? 'align-items-end' : 'align-items-start',
        this.makeFontSize(this.size),
        this.last ? 'mb-2' : 'mb-1'
      ]
    },
    componentStyle () {
      return {
        '--bc-chat-message-radius': RADII[this.roundness] || this.roundness,
        '--bc-chat-message-max-width': this.maxWidth,
        // the avatar column's width, also the indent of the name and the time
        '--bc-chat-message-avatar-width': this.currentAvatarProps.size
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the name screen readers hear: the sender's, or "You" for own messages
    senderName () {
      return this.name || (this.sent ? this.currentLabels.you : null)
    },
    showName () {
      return this.first && (!!this.name || !!this.$slots.name)
    },
    hasAvatar () {
      return !!this.avatar || !!this.$slots.avatar || Object.keys(this.avatarProps).length > 0
    },
    // a button only with an avatar-click listener (otherwise every message would be a Tab stop)
    isAvatarClickable () {
      const props = this.$.vnode.props || {}
      return !!(props.onAvatarClick || props['onAvatar-click'])
    },
    currentAvatarProps () {
      return {
        src: this.avatar,
        size: '32px',
        elevation: 'none',
        borderWidth: 0,
        fontSize: 'xs',
        ...this.avatarProps
      }
    },
    // without an avatar image: the first letters of the name's first and last words
    initials () {
      const words = String(this.name || '').trim().split(/\s+/).filter(word => word)
      return words.length ? (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase() : ''
    },
    // text: one bubble per string
    parts () {
      if (Array.isArray(this.text)) {
        return this.text.filter(part => part !== null && part !== undefined && part !== '')
      }
      return this.text === undefined || this.text === null || this.text === '' ? [] : [this.text]
    },
    bubbleColor () {
      return this.color || (this.sent ? 'primary' : null)
    },
    hasMeta () {
      return !!this.$slots.meta || !!this.formattedTime || !!this.status
    },
    formattedTime () {
      const time = this.time
      if (time === undefined || time === null || time === '') {
        return ''
      }
      if (typeof time === 'string') {
        return time
      }
      const date = new Date(time)
      return isNaN(date) ? '' : new Intl.DateTimeFormat(this.locale || undefined, { hour: 'numeric', minute: '2-digit' }).format(date)
    },
    timeAttribute () {
      if (this.time instanceof Date || typeof this.time === 'number') {
        const date = new Date(this.time)
        return isNaN(date) ? null : date.toISOString()
      }
      return null
    },
    statusIcon () {
      return {
        ...DEFAULT_STATUS_ICONS,
        ...this.statusIcons
      }[this.status]
    },
    statusCssClasses () {
      return [
        `${this.baseCss}-status`,
        `${this.baseCss}-status-${this.status}`,
        'inline-flex',
        'align-items-center'
      ]
    }
  },
  props: {
    avatar: {
      type: String
    },
    avatarProps: {
      type: Object,
      default () {
        return {}
      }
    },
    color: {
      type: String
    },
    first: {
      type: Boolean,
      default: true
    },
    html: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    last: {
      type: Boolean,
      default: true
    },
    locale: {
      type: String
    },
    maxWidth: {
      type: String,
      default: '75%'
    },
    name: {
      type: String
    },
    roundness: {
      type: String,
      default: '2xl'
    },
    sent: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    status: {
      type: String,
      validator: value => {
        return [
          'sending',
          'sent',
          'delivered',
          'read',
          'error'
        ].includes(value)
      }
    },
    statusIcons: {
      type: Object,
      default () {
        return {}
      }
    },
    text: {
      type: [String, Array]
    },
    time: {
      type: [String, Date, Number]
    },
    variant: {
      type: String,
      default: 'solid'
    }
  },
  methods: {
    sanitize (html) {
      return sanitizeHTML(String(html))
    },
    // the corners on the sender's side are tight between bubbles of one group
    bubbleCssClasses (index, count) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-bubble`,
        this.bubbleColor ? this.makeUiColorVariant(this.bubbleColor, this.variant) : `${baseCss}-bubble-neutral`,
        !this.first || index > 0 ? `${baseCss}-bubble-joined-top` : null,
        !this.last || index < count - 1 ? `${baseCss}-bubble-joined-bottom` : null,
        index > 0 ? 'mt-1' : null,
        'px-3',
        'py-2'
      ]
    }
  }
}
</script>
<style>
.bc-chat-message
{
  --bc-chat-message-tight: min(var(--bc-chat-message-radius), 0.25rem);
  --bc-chat-message-avatar-gap: 0.5rem;
}

/* the full width, so max-width of the bubbles is a share of it */
.bc-chat-message .bc-chat-message-row
{
  width: 100%;
}

.bc-chat-message-sent .bc-chat-message-row
{
  flex-direction: row-reverse;
}

.bc-chat-message .bc-chat-message-avatar
{
  flex-shrink: 0;
  width: var(--bc-chat-message-avatar-width);
  margin: 0 var(--bc-chat-message-avatar-gap);
}

/* the name and the time start where the bubbles start */
.bc-chat-message-received.bc-chat-message-with-avatar .bc-chat-message-indent
{
  margin-left: calc(var(--bc-chat-message-avatar-width) + 2 * var(--bc-chat-message-avatar-gap));
}

.bc-chat-message-sent.bc-chat-message-with-avatar .bc-chat-message-indent
{
  margin-right: calc(var(--bc-chat-message-avatar-width) + 2 * var(--bc-chat-message-avatar-gap));
}

.bc-chat-message .bc-chat-message-avatar-button
{
  background: none;
  border: 0;
  border-radius: 50%;
  padding: 0;
  line-height: 0;
}

.bc-chat-message .bc-chat-message-avatar-button:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-chat-message .bc-chat-message-bubbles
{
  max-width: var(--bc-chat-message-max-width);
}

.bc-chat-message-sent .bc-chat-message-bubbles
{
  align-items: flex-end;
}

.bc-chat-message-received .bc-chat-message-bubbles
{
  align-items: flex-start;
}

.bc-chat-message .bc-chat-message-name
{
  max-width: var(--bc-chat-message-max-width);
}

.bc-chat-message .bc-chat-message-bubble
{
  border-radius: var(--bc-chat-message-radius);
  max-width: 100%;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.bc-chat-message .bc-chat-message-bubble-neutral
{
  background-color: var(--chat-message-neutral-light, rgba(127, 127, 127, 0.14));
  color: inherit;
}

.bc-app-theme-dark .bc-chat-message .bc-chat-message-bubble-neutral
{
  background-color: var(--chat-message-neutral-dark, rgba(127, 127, 127, 0.24));
}

/* html content: no pre-wrap (the markup has its own breaks), no outer margins */
.bc-chat-message .bc-chat-message-html
{
  white-space: normal;
}

.bc-chat-message .bc-chat-message-html > :first-child
{
  margin-top: 0;
}

.bc-chat-message .bc-chat-message-html > :last-child
{
  margin-bottom: 0;
}

.bc-chat-message .bc-chat-message-html a
{
  color: inherit;
  text-decoration: underline;
}

.bc-chat-message-received .bc-chat-message-bubble-joined-top
{
  border-top-left-radius: var(--bc-chat-message-tight);
}

.bc-chat-message-received .bc-chat-message-bubble-joined-bottom
{
  border-bottom-left-radius: var(--bc-chat-message-tight);
}

.bc-chat-message-sent .bc-chat-message-bubble-joined-top
{
  border-top-right-radius: var(--bc-chat-message-tight);
}

.bc-chat-message-sent .bc-chat-message-bubble-joined-bottom
{
  border-bottom-right-radius: var(--bc-chat-message-tight);
}

/* the actions appear with the pointer over the message or the focus in it; touch screens have no hover */
.bc-chat-message .bc-chat-message-actions
{
  align-self: center;
  flex-shrink: 0;
  gap: 0.125rem;
  opacity: 0;
  transition: opacity 0.15s;
}

.bc-chat-message:hover .bc-chat-message-actions,
.bc-chat-message:focus-within .bc-chat-message-actions
{
  opacity: 1;
}

@media (hover: none)
{
  .bc-chat-message .bc-chat-message-actions
  {
    opacity: 1;
  }
}

.bc-chat-message .bc-chat-message-meta
{
  gap: 0.25rem;
}

.bc-chat-message .bc-chat-message-status
{
  opacity: 0.7;
}

.bc-chat-message .bc-chat-message-status-read
{
  color: var(--text-info-ghost, #2f80ed);
  opacity: 1;
}

.bc-app-theme-dark .bc-chat-message .bc-chat-message-status-read
{
  color: var(--text-info-ghost-dark, #6aa7ff);
}

.bc-chat-message .bc-chat-message-status-error,
.bc-chat-message .bc-chat-message-error-text
{
  color: var(--text-danger-ghost, #d32f2f);
  opacity: 1;
}

.bc-app-theme-dark .bc-chat-message .bc-chat-message-status-error,
.bc-app-theme-dark .bc-chat-message .bc-chat-message-error-text
{
  color: var(--text-danger-ghost-dark, #ff6b6b);
}

.bc-chat-message .bc-chat-message-retry
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  font-weight: 600;
  padding: 0 0.25rem;
  text-decoration: underline;
}

.bc-chat-message .bc-chat-message-retry:focus-visible
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-chat-message .bc-chat-message-actions
  {
    transition: none;
  }
}
</style>
