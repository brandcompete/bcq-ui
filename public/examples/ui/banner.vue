<template>
  <bc-container :class="['p-4']">
    <bc-banner v-model:visible="cookies" dismissible size="md" roundness="md" :class="['mb-4']">
      This site uses cookies to remember your preferences.
    </bc-banner>
    <bc-banner v-model:visible="maintenance" color="caution" variant="soft" size="md" roundness="md" x-align="left" :class="['mb-4']">
      Scheduled maintenance on Saturday, 02:00 - 04:00 UTC. The dashboard will be read-only.
    </bc-banner>
    <bc-banner v-model:visible="saved" color="success" variant="outline" size="md" roundness="md" dismissible dismiss-icon="check" :class="['mb-4']">
      Your profile was saved.
    </bc-banner>
    <bc-banner v-model:visible="trial" color="discovery" variant="solid" size="sm" elevation="md" :padding="['p-4']" :class="['mb-4']">
      Your trial ends in 5 days. Upgrade to keep your projects.
    </bc-banner>
    <bc-btn variant="outline" icon-left="refresh" :disabled="cookies && saved" @click="reset">Show dismissed banners</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      cookies: true,
      maintenance: true,
      saved: true,
      trial: true
    }
  },
  methods: {
    reset () {
      this.cookies = true
      this.saved = true
    }
  }
}
</script>
