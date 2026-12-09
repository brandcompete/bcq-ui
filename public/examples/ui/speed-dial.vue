<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" label="Share" @item-click="onItemClick" />
      </bc-grid-col>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" icon="share-variant" label="Share" color="discovery" variant="soft" vertical @item-click="onItemClick" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['my-4', 'opacity-70']">Last action: {{ action || '-' }}</p>
    <!-- position absolute: aligned inside the nearest positioned parent -->
    <bc-card :class="['relative']" :style="{ height: '220px' }">
      <bc-card-text>Document preview</bc-card-text>
      <bc-speed-dial :items="items" position="absolute" x-align="right" y-align="bottom" color="success" vertical :z-index="10" @item-click="onItemClick" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      action: null,
      items: [
        { action: 'email', label: 'Email', icon: 'email', color: 'info', variant: 'solid' },
        { action: 'link', label: 'Copy link', icon: 'link-variant', color: 'secondary', variant: 'solid' },
        { action: 'print', label: 'Print', icon: 'printer', color: 'caution', variant: 'solid' },
        { action: 'download', label: 'Download', icon: 'download', color: 'success', variant: 'solid' }
      ]
    }
  },
  methods: {
    onItemClick (item) {
      this.action = item.label || item.action
    }
  }
}
</script>
