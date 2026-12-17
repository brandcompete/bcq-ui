<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="cloud-download" :loading="visible" @click="load">Load reports (2 seconds)</bc-btn>
      <bc-btn icon-left="sync" variant="outline" color="discovery" :loading="visible" @click="load('sync')">Sync with a custom icon</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Loaded {{ count }} time(s)</p>
    <!-- over the whole app: usually placed once in App.vue, as a child of <bc-app> -->
    <bc-loading-overlay :visible="visible" :icon="icon" size="4xl" />
    <!-- over one card: contained, with a message, shown only if loading takes longer than 300 ms -->
    <bc-card roundness="md" :class="['mt-4']">
      <bc-card-title>Orders</bc-card-title>
      <bc-card-text>
        <p v-for="order in orders" :key="order">{{ order }}</p>
        <bc-btn size="sm" elevation="none" icon-left="reload" :loading="cardLoading" @click="reloadCard">Reload</bc-btn>
      </bc-card-text>
      <bc-loading-overlay contained size="2xl" message="Loading orders..." :delay="300" :blur="2" :visible="cardLoading" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      icon: 'loading',
      count: 0,
      cardLoading: false,
      orders: ['#1001 Strings', '#1002 Picks', '#1003 Capo']
    }
  },
  methods: {
    load (icon) {
      this.icon = icon === 'sync' ? 'sync' : 'loading'
      this.visible = true
      setTimeout(() => {
        this.visible = false
        this.count++
      }, 2000)
    },
    reloadCard () {
      this.cardLoading = true
      setTimeout(() => {
        this.cardLoading = false
      }, 2000)
    }
  }
}
</script>
