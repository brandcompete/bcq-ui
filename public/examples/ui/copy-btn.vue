<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2']">
      <code>{{ command }}</code>
      <bc-copy-btn :text="command" :class="['ml-2']" @copy="onCopy" @error="onError" />
    </p>
    <bc-text-field id="example-copy-field" v-model:value="message" label="Message" :class="['mb-2']" />
    <bc-copy-btn target="#example-copy-field input" label="Copy message" variant="outline" @copy="onCopy" @error="onError" />
    <p :class="['mt-4', 'text-sm']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      command: 'npm install @martin.ivanov.brandcompete/bcq-ui',
      message: 'Hello from bc-copy-btn',
      status: 'Nothing copied yet'
    }
  },
  methods: {
    onCopy (text) {
      this.status = `Copied: ${text}`
    },
    onError () {
      this.status = 'The browser refused to copy'
    }
  }
}
</script>
