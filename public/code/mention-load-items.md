<template>
  <bc-mention
    :load-items="loadUsers"
    :min-chars="1"
    :item-text="user => `${user.firstName} ${user.lastName}`"
    :item-value="user => user.username"
    @error="error = $event">
    <bc-text-field v-model:value="message" label="Message" />
  </bc-mention>
</template>
<script>
// DummyJSON's free demo API: no key needed, allows requests from the browser
const USERS_API = 'https://dummyjson.com/users/search'

export default {
  data () {
    return {
      message: '',
      error: null
    }
  },
  methods: {
    // called after the debounce with the name typed after the trigger; return the suggestions or a Promise of them.
    // the component shows the loading state meanwhile and ignores answers to older queries.
    loadUsers (query, trigger) {
      return fetch(`${USERS_API}?limit=8&select=firstName,lastName,username,image&q=${encodeURIComponent(query)}`)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => data.users || [])
    }
  }
}
</script>
