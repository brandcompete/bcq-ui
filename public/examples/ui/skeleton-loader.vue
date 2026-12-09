<template>
  <bc-container :class="['p-4']">
    <bc-card>
      <bc-card-text v-if="loading">
        <bc-container :class="['flex', 'align-items-center', 'gap-2', 'mb-4']">
          <bc-skeleton-loader height="48px" :block="false" :style="{ width: '48px' }" />
          <bc-container :class="['flex-grow-1']">
            <bc-skeleton-loader :class="['w-6', 'mb-2']" />
            <bc-skeleton-loader height="12px" :class="['w-4']" color="info" variant="soft" />
          </bc-container>
        </bc-container>
        <bc-skeleton-loader v-for="(width, index) in ['w-full', 'w-full', 'w-9']" :key="index" animation="none" variant="soft" roundness="sm" :class="[width, 'mb-2']" />
      </bc-card-text>
      <bc-card-text v-else>
        <bc-container :class="['flex', 'align-items-center', 'gap-2', 'mb-4']">
          <bc-avatar icon="account" size="48px" />
          <bc-container>
            <bc-container :class="['font-bold']">Anna Schmidt</bc-container>
            <bc-container :class="['opacity-50', 'text-sm']">Product designer, Berlin</bc-container>
          </bc-container>
        </bc-container>
        <p>Designs the onboarding flow and the dashboard of the mobile app. Previously worked on design systems for e-commerce.</p>
      </bc-card-text>
    </bc-card>
    <bc-btn size="sm" icon-left="reload" :class="['mt-4']" @click="reload">Reload profile</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      loading: true
    }
  },
  mounted () {
    this.reload()
  },
  methods: {
    reload () {
      this.loading = true
      setTimeout(() => {
        this.loading = false
      }, 2500)
    }
  }
}
</script>
