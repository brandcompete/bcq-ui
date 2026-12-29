<template>
  <bc-container :class="['p-4']">
    <bc-auth-form
      v-model:mode="mode"
      :modes="['signin', 'signup', 'reset']"
      :providers="providers"
      username-type="email"
      remember-me
      confirm-password
      strength-meter
      :authenticate="authenticate"
      :connect-provider="connectProvider"
      @success="onSuccess">
      <!-- fields of your own, checked with the others -->
      <template v-slot:fields="{ mode }">
        <bc-checkbox v-if="mode === 'signup'" v-model:checked="terms" label="I accept the terms" :rules="[{ required: true, message: 'Please accept the terms' }]" />
      </template>
    </bc-auth-form>
    <p :class="['mt-3', 'text-sm', 'text-center', 'opacity-70']">{{ result || 'The password "wrong" fails' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      mode: 'signin',
      terms: false,
      result: '',
      // known providers by name, your own as objects
      providers: ['google', 'github', { name: 'acme', label: 'Acme', icon: 'domain' }]
    }
  },
  methods: {
    // your request to the server; a rejected promise shows its message
    authenticate ({ mode, username, password }) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (password === 'wrong') {
            reject(new Error('Wrong email or password'))
          } else {
            resolve(mode === 'reset' ? { message: `We sent a link to ${username}` } : {})
          }
        }, 1000)
      })
    },
    // e.g. open the provider's popup here
    connectProvider () {
      return new Promise(resolve => setTimeout(resolve, 1000))
    },
    onSuccess ({ mode, provider }) {
      this.result = `${mode}: done${provider ? ` with ${provider}` : ''}`
    }
  }
}
</script>
