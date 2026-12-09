<template>
  <bc-container :class="['p-4']">
    <bc-switcher v-model:checked="settings.notifications" label="Email notifications" :class="['mb-3']" />
    <bc-switcher v-model:checked="settings.newsletter" label="Monthly newsletter" label-font-weight="semibold" :class="['mb-3']" />
    <bc-switcher v-model:checked="settings.darkMode" label="Dark mode" label-uppercase label-font-size="xs" :class="['mb-3']" />
    <bc-switcher :checked="true" label="Required cookies (always on)" disabled :class="['mb-4']" />
    <bc-container :class="['flex', 'gap-4', 'mb-4']">
      <bc-switcher v-model:checked="wifi" label="Wi-Fi" :block="false" />
      <bc-switcher v-model:checked="bluetooth" label="Bluetooth" :block="false" />
    </bc-container>
    <p :class="['opacity-70']">Settings: {{ JSON.stringify(settings) }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      settings: {
        notifications: true,
        newsletter: false,
        darkMode: true
      },
      wifi: true,
      bluetooth: false
    }
  }
}
</script>
