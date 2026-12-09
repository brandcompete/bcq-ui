<template>
  <bc-container :class="['p-4']">
    <bc-alert v-model:visible="updateVisible" color="info" variant="soft" icon="information-outline" :class="['mb-4']">
      Version 2.4 is available. Restart the app to install it.
    </bc-alert>
    <bc-alert color="success" icon="check-circle-outline" :dismissible="false" :class="['mb-4']">
      Your changes have been saved.
    </bc-alert>
    <bc-alert color="caution" variant="solid" icon="alert-outline" :dismissible="false" :class="['mb-4']">
      Your trial ends in 3 days. <a href="#" :class="['underline']">Choose a plan</a>
    </bc-alert>
    <bc-alert v-model:visible="errorVisible" color="danger" variant="outline" icon="alert-circle-outline" size="md" roundness="md" elevation="none" :padding="['p-2']" :class="['mb-4']">
      Payment failed: the card was declined.
    </bc-alert>
    <bc-btn size="sm" variant="ghost" icon-left="restore" :disabled="updateVisible && errorVisible" @click="restore">Show dismissed alerts</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      updateVisible: true,
      errorVisible: true
    }
  },
  methods: {
    restore () {
      this.updateVisible = true
      this.errorVisible = true
    }
  }
}
</script>
