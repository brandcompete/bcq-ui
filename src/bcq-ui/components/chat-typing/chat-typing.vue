<template>
  <!-- always rendered: a live region announces only text that changes inside it -->
  <div role="status" :class="componentCssClasses" :style="componentStyle">
    <template v-if="visible">
      <div v-if="hasAvatar" :class="[`${baseCss}-avatar`]">
        <slot name="avatar">
          <bc-avatar v-bind="currentAvatarProps">{{ avatar ? null : initials }}</bc-avatar>
        </slot>
      </div>
      <div :class="bubbleCssClasses" aria-hidden="true">
        <span v-for="dot in 3" :key="dot" :class="[`${baseCss}-dot`]" />
      </div>
      <span :class="['sr-only']">{{ announcement }}</span>
    </template>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcAvatar from '../avatar/avatar.vue'
import { RADII } from '../chat-message/chat.js'

const DEFAULT_LABELS = {
  typing: '{name} is typing',
  someone: 'Someone is typing'
}

// the "…" bubble of a chat while someone is typing, lined up with bc-chat-message's received messages
export default {
  name: 'BcChatTyping',
  components: {
    BcAvatar
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('chat-typing')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'flex',
        'flex-row',
        'align-items-end',
        this.makeFontSize(this.size),
        this.visible ? 'mb-2' : null
      ]
    },
    componentStyle () {
      return {
        '--bc-chat-typing-radius': RADII[this.roundness] || this.roundness
      }
    },
    bubbleCssClasses () {
      return [
        `${this.baseCss}-bubble`,
        this.color ? this.makeUiColorVariant(this.color, this.variant) : `${this.baseCss}-bubble-neutral`,
        'inline-flex',
        'align-items-center',
        'px-3',
        'py-2'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    announcement () {
      return this.name ? this.currentLabels.typing.replace('{name}', this.name) : this.currentLabels.someone
    },
    initials () {
      const words = String(this.name || '').trim().split(/\s+/).filter(word => word)
      return words.length ? (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase() : ''
    },
    hasAvatar () {
      return !!this.avatar || !!this.$slots.avatar || Object.keys(this.avatarProps).length > 0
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
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    name: {
      type: String
    },
    roundness: {
      type: String,
      default: '2xl'
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    visible: {
      type: Boolean,
      default: true
    }
  }
}
</script>
<style>
.bc-chat-typing .bc-chat-typing-avatar
{
  flex-shrink: 0;
  margin: 0 0.5rem;
}

.bc-chat-typing .bc-chat-typing-bubble
{
  border-radius: var(--bc-chat-typing-radius);
  gap: 0.25em;
  height: 2.5em;
}

.bc-chat-typing .bc-chat-typing-bubble-neutral
{
  background-color: var(--chat-message-neutral-light, rgba(127, 127, 127, 0.14));
}

.bc-app-theme-dark .bc-chat-typing .bc-chat-typing-bubble-neutral
{
  background-color: var(--chat-message-neutral-dark, rgba(127, 127, 127, 0.24));
}

.bc-chat-typing .bc-chat-typing-dot
{
  animation: bc-chat-typing-bounce 1.2s infinite ease-in-out;
  background-color: currentColor;
  border-radius: 50%;
  display: inline-block;
  height: 0.45em;
  opacity: 0.5;
  width: 0.45em;
}

.bc-chat-typing .bc-chat-typing-dot:nth-child(2)
{
  animation-delay: 0.15s;
}

.bc-chat-typing .bc-chat-typing-dot:nth-child(3)
{
  animation-delay: 0.3s;
}

@keyframes bc-chat-typing-bounce
{
  0%, 60%, 100%
  {
    opacity: 0.35;
    transform: translateY(0);
  }

  30%
  {
    opacity: 0.9;
    transform: translateY(-0.3em);
  }
}

/* reduced motion: the dots fade instead of bouncing */
@keyframes bc-chat-typing-fade
{
  0%, 100%
  {
    opacity: 0.3;
  }

  50%
  {
    opacity: 0.9;
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-chat-typing .bc-chat-typing-dot
  {
    animation-name: bc-chat-typing-fade;
    animation-duration: 2s;
  }
}
</style>
