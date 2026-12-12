<template>
  <bc-async-form :form-data="signup" @submit="create">
    <bc-text-field v-model:value="signup.username" name="username" label="Username" :rules="usernameRules" />
    <bc-btn type="submit">Sign up</bc-btn>
  </bc-async-form>
</template>
<script>
export default {
  data () {
    return {
      signup: {
        username: ''
      },
      usernameRules: [
        'required',
        { pattern: '[a-z0-9_]{3,20}', message: '3 to 20 lowercase letters, digits or _' },
        // runs only once the rules before it passed; only the latest check's answer is shown, and submitting waits
        // for it. A request that fails counts as invalid: catch it to let the value through instead
        value => fetch(`/api/usernames/${encodeURIComponent(value)}`)
          .then(response => response.json())
          .then(data => data.available || `${value} is taken`)
      ]
    }
  },
  methods: {
    create (signup) {
      // the server agreed the name was free
    }
  }
}
</script>
