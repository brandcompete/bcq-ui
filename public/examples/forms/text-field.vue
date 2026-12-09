<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="name" label="Full name" placeholder="Jane Doe" icon-left="account" clearable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ name || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="email" type="email" label="Email" icon-left="email-outline" :error="!emailValid" :hint="emailValid ? 'We never share your email' : 'Enter a valid email address'" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="password" type="password" label="Password" hint="At least 8 characters" :min-length="8" reveal />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- the mask formats the typed digits -->
        <bc-text-field v-model:value="phone" type="tel" label="Phone" mask="+49 ### #######" mask-placeholder="_" icon-left="phone" @mask-complete="phoneComplete = $event" />
        <p :class="['mt-2', 'opacity-70']">{{ phone || '-' }} {{ phoneComplete ? '(complete)' : '' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-2']">
        <bc-text-field v-model:value="message" label="Message" placeholder="How can we help?" :max-length="200" :hint="`${message.length} / 200`" multiline auto-resize :rows="3" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      name: 'Jane Doe',
      email: 'jane@example',
      password: '',
      phone: '',
      phoneComplete: false,
      message: ''
    }
  },
  computed: {
    emailValid () {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)
    }
  }
}
</script>
