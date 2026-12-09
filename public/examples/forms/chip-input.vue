<template>
  <bc-container :class="['p-4']">
    <bc-chip-input v-model:chips="tags" label="Tags" hint="Press Enter or comma to add, double-click a chip to edit" :class="['mb-4']" @add="log(`added ${$event}`)" @remove="log(`removed ${$event}`)" />
    <bc-chip-input v-model:chips="emails" label="Invite by email" icon="email" color="info" variant="soft" :max="5" :separators="['Enter', ',', ' ']" :validate="validateEmail" :case-sensitive="false" placeholder="name@example.com" :class="['mb-4']" />
    <bc-chip-input :chips="['admin', 'billing']" label="Roles (read only)" readonly />
    <p :class="['mt-4', 'opacity-70']">Tags: {{ tags.join(', ') || '-' }}</p>
    <p :class="['opacity-70']">Last change: {{ lastChange || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tags: ['vue', 'design-system'],
      emails: ['anna@example.com'],
      lastChange: null
    }
  },
  methods: {
    log (text) {
      this.lastChange = text
    },
    // true accepts, a string refuses and is shown as the error
    validateEmail (chip) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(chip) || 'Not a valid email address'
    }
  }
}
</script>
