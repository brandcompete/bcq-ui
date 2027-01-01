<template>
  <bc-container :class="['p-4']">
    <bc-weekly-hours v-model:value="hours" label="Opening hours" />
    <bc-heading :margin="['mt-4', 'mb-2']">On the website</bc-heading>
    <!-- time-zone: where the shop is, so "Open now" is right for every visitor -->
    <bc-weekly-hours :value="hours" readonly grouped show-status time-zone="Europe/Berlin" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // days left out are closed
      hours: {
        monday: [{ from: '09:00', to: '12:00' }, { from: '13:00', to: '18:00' }],
        tuesday: [{ from: '09:00', to: '18:00' }],
        wednesday: [{ from: '09:00', to: '18:00' }]
      }
    }
  }
}
</script>
