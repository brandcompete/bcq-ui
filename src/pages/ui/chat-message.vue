<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color (sent)" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'align-content-center', 'text-center']">
              <!-- not props: switch the avatars, names, times, statuses and the actions slot on and off -->
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" v-for="(checked, prop) in config.booleanProps" :key="prop" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2']">
          <!-- the messages are a log: screen readers announce the new ones -->
          <div ref="log" role="log" aria-label="Support chat" :class="['chat-message-demo-log', 'p-2']">
            <bc-chat-message
              v-for="{ message, first, last } in groupedMessages"
              :key="message.id"
              :text="message.text"
              :html="message.html"
              :sent="message.sent"
              :name="config.booleanProps.names ? message.name : undefined"
              :first="first"
              :last="last"
              :avatar-props="config.booleanProps.avatars && !message.sent ? { color: config.agent.color, variant: 'solid' } : {}"
              :time="config.booleanProps.times ? message.time : undefined"
              :status="config.booleanProps.status ? message.status : undefined"
              :color="message.sent ? config.color[0] : undefined"
              :variant="config.variant[0]"
              :size="config.size[0]"
              :roundness="config.roundness[0]"
              @retry="retry(message)"
              @avatar-click="log('@avatar-click', 'bc-chat-message', message.name)">
              <template v-if="config.booleanProps.actions" v-slot:actions>
                <bc-copy-btn :text="message.html ? stripTags(message.text) : [].concat(message.text).join('\n')" size="xs" variant="ghost" elevation="none" roundness="full" :labels="{ copy: config.copy }" />
                <bc-btn size="xs" variant="ghost" elevation="none" roundness="full" :color="message.liked ? 'danger' : 'secondary'" :icon="message.liked ? 'heart' : 'heart-outline'" :aria-label="config.like" :title="config.like" :aria-pressed="message.liked ? 'true' : 'false'" @click="message.liked = !message.liked" />
              </template>
            </bc-chat-message>
            <bc-chat-typing :visible="typing" :name="config.agent.name" :avatar-props="config.booleanProps.avatars ? { color: config.agent.color, variant: 'solid' } : {}" :size="config.size[0]" :roundness="config.roundness[0]" />
          </div>
          <form :class="['flex', 'align-items-center', 'gap-2', 'pt-2']" @submit.prevent="send">
            <bc-text-field v-model:value="draft" :placeholder="config.placeholder" :aria-label="config.placeholder" :class="['flex-1']" />
            <bc-btn type="submit" :color="config.color[0]" elevation="none" icon-right="send" :disabled="!draft.trim()">{{ config.send }}</bc-btn>
          </form>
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
  name: 'PageBcChatMessage',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      messages: [],
      draft: '',
      typing: false,
      replyIndex: 0
    }
  },
  computed: {
    // a sender's messages in a row are a group: the name on the first, the avatar on the last
    groupedMessages () {
      return this.messages.map((message, index) => {
        const previous = this.messages[index - 1]
        const next = this.messages[index + 1]
        return {
          message,
          first: !previous || previous.sent !== message.sent,
          last: !next || next.sent !== message.sent
        }
      })
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearTimeout(this.timer)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.messages = data.config.conversation.map((message, index) => this.makeMessage(message, index))
        this.scrollToEnd()
      })
    },
    makeMessage ({ sender, text, html, minutesAgo, status }, id) {
      const sent = sender === 'me'
      return {
        id,
        sent,
        name: sent ? this.config.me : this.config.agent.name,
        text,
        html: !!html,
        time: new Date(Date.now() - minutesAgo * 60000),
        status: sent ? status : undefined,
        liked: false
      }
    },
    // the log keeps its newest message in view
    scrollToEnd () {
      this.$nextTick(() => {
        const log = this.$refs.log
        if (log) {
          log.scrollTop = log.scrollHeight
        }
      })
    },
    send () {
      const text = this.draft.trim()
      if (!text) {
        return
      }
      this.draft = ''
      const message = this.makeMessage({ sender: 'me', text, minutesAgo: 0, status: 'sending' }, this.messages.length)
      this.messages.push(message)
      this.scrollToEnd()
      this.log('@send', 'bc-chat-message', text)
      this.deliver(message)
    },
    // sending -> sent -> delivered, then the agent types and answers, which marks the message read
    deliver (message) {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        message.status = 'sent'
        this.timer = setTimeout(() => {
          message.status = 'delivered'
          this.typing = true
          this.scrollToEnd()
          this.timer = setTimeout(() => {
            this.typing = false
            message.status = 'read'
            const replies = this.config.replies
            this.messages.push(this.makeMessage({ sender: 'agent', text: replies[this.replyIndex % replies.length], minutesAgo: 0 }, this.messages.length))
            this.replyIndex += 1
            this.scrollToEnd()
          }, 1800)
        }, 600)
      }, 600)
    },
    retry (message) {
      this.log('@retry', 'bc-chat-message', message.text)
      message.status = 'sending'
      message.time = new Date()
      this.deliver(message)
    },
    stripTags (html) {
      return new DOMParser().parseFromString(html, 'text/html').body.textContent
    }
  }
}
</script>
<style>
.chat-message-demo-log
{
  height: 460px;
  overflow-y: auto;
  border: solid 1px rgba(127, 127, 127, 0.25);
  border-radius: 0.5rem;
}
</style>
