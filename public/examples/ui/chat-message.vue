<template>
  <bc-container :class="['p-4']">
    <!-- a log: screen readers announce the messages added to it -->
    <div role="log" aria-label="Chat" :class="['p-2']">
      <bc-chat-message
        v-for="{ message, first, last } in groupedMessages"
        :key="message.id"
        :text="message.text"
        :sent="message.sent"
        :name="message.sent ? undefined : 'Anna Berg'"
        :avatar-props="message.sent ? {} : { color: 'success', variant: 'solid' }"
        :first="first"
        :last="last"
        :time="message.time"
        :status="message.status"
        @retry="send(message)" />
      <bc-chat-typing :visible="typing" name="Anna Berg" :avatar-props="{ color: 'success', variant: 'solid' }" />
    </div>
    <form :class="['flex', 'gap-2', 'pt-2']" @submit.prevent="submit">
      <bc-text-field v-model:value="draft" placeholder="Write a message..." :class="['flex-1']" />
      <bc-btn type="submit" elevation="none" :disabled="!draft.trim()">Send</bc-btn>
    </form>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      draft: '',
      typing: false,
      messages: [
        { id: 1, sent: false, text: ['Hi! I\'m Anna from support.', 'How can I help?'], time: new Date() },
        { id: 2, sent: true, text: 'Where is my order?', time: new Date(), status: 'read' }
      ]
    }
  },
  computed: {
    // one sender's messages in a row are a group: the name on the first, the avatar on the last
    groupedMessages () {
      return this.messages.map((message, index) => ({
        message,
        first: this.messages[index - 1]?.sent !== message.sent,
        last: this.messages[index + 1]?.sent !== message.sent
      }))
    }
  },
  methods: {
    submit () {
      const message = { id: Date.now(), sent: true, text: this.draft.trim(), time: new Date(), status: 'sending' }
      this.draft = ''
      this.messages.push(message)
      this.send(message)
    },
    // a pretend server: delivered, then Anna types and answers
    send (message) {
      message.status = 'sending'
      setTimeout(() => {
        message.status = 'delivered'
        this.typing = true
        setTimeout(() => {
          this.typing = false
          message.status = 'read'
          this.messages.push({ id: Date.now(), sent: false, text: 'Let me check that for you.', time: new Date() })
        }, 1500)
      }, 500)
    }
  }
}
</script>
