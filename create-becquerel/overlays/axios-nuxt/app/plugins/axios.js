import axios from 'axios'

// HTTP client, available in components as this.$axios and in useNuxtApp().$axios. An instance per app: on the server
// every request has its own app, so headers set for one visitor never reach another
export default defineNuxtPlugin(() => {
  return {
    provide: {
      axios: axios.create()
    }
  }
})
