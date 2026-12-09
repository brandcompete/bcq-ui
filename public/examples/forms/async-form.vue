<template>
  <bc-container :class="['p-4']">
    <!-- submit/reset are handled in the page (no page reload); both events pass form-data back -->
    <bc-async-form :form-data="form" :disabled="sending" autocomplete="off" @submit="send" @reset="clear">
      <template v-slot:top>
        <h3 :class="['mb-4']">Contact sales</h3>
      </template>
      <bc-grid>
        <bc-grid-col :span="12" :md="6" :class="['p-1']">
          <bc-text-field v-model:value="form.name" label="Name" icon-left="account" />
        </bc-grid-col>
        <bc-grid-col :span="12" :md="6" :class="['p-1']">
          <bc-text-field v-model:value="form.email" label="Email" type="email" icon-left="email" />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-dropdown v-model:value="form.plan" label="Plan" :items="plans" :visible-items="plans.length" />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-text-field v-model:value="form.message" label="Message" multiline :rows="3" />
        </bc-grid-col>
      </bc-grid>
      <template v-slot:bottom>
        <bc-container :class="['flex', 'gap-2', 'mt-4']">
          <bc-btn type="submit" icon-left="send" :loading="sending">Send</bc-btn>
          <bc-btn type="reset" variant="outline">Reset</bc-btn>
        </bc-container>
      </template>
    </bc-async-form>
    <p :class="['mt-4', 'opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      sending: false,
      status: 'Not sent yet',
      form: { name: '', email: '', plan: ['team'], message: '' },
      plans: [
        { label: 'Starter', value: 'starter' },
        { label: 'Team', value: 'team' },
        { label: 'Enterprise', value: 'enterprise' }
      ]
    }
  },
  methods: {
    // a real app would post formData with fetch() here
    send (formData) {
      this.sending = true
      setTimeout(() => {
        this.sending = false
        this.status = `Sent: ${formData.name || 'anonymous'}, ${formData.plan.join(', ')} plan`
      }, 1000)
    },
    clear () {
      this.form = { name: '', email: '', plan: ['team'], message: '' }
      this.status = 'Form cleared'
    }
  }
}
</script>
