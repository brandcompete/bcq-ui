<template>
  <bc-container :class="['p-4']">
    <bc-container display="flex" :class="['align-items-center', 'gap-6', 'mb-4']">
      <!-- a counter on an icon -->
      <bc-badge :value="messages" v-model:visible="hasMessages">
        <bc-icon name="email-outline" :size="2" />
      </bc-badge>
      <!-- an icon instead of a value, other color and placement -->
      <bc-badge icon="check" color="success" placement="bottom-right">
        <bc-avatar src="https://picsum.photos/seed/maria/200/200" />
      </bc-badge>
      <bc-badge value="new" color="info" placement="top-left">
        <bc-btn variant="outline">Reports</bc-btn>
      </bc-badge>
    </bc-container>
    <bc-container display="flex" :class="['gap-2']">
      <bc-btn size="sm" icon-left="email-plus-outline" @click="receive">New message</bc-btn>
      <bc-btn size="sm" variant="ghost" icon-left="email-open-outline" :disabled="!hasMessages" @click="readAll">Mark all as read</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      messages: 3,
      hasMessages: true
    }
  },
  methods: {
    receive () {
      this.messages++
      this.hasMessages = true
    },
    readAll () {
      this.messages = 0
      this.hasMessages = false
    }
  }
}
</script>
