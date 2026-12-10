<template>
  <bc-container :class="['p-4', 'flex', 'justify-content-center']">
    <!-- an app layout: the content scrolls, the bar stays at the bottom (use :fixed="true" for a real page) -->
    <bc-card elevation="lg" roundness="xl" :class="['flex', 'flex-column', 'overflow-hidden']" :style="{ width: '360px', maxWidth: '100%', height: '560px' }">
      <bc-container :class="['p-3', 'text-lg', 'font-semibold']">{{ current.label }}</bc-container>
      <bc-divider />
      <bc-container id="example-content" :class="['flex-grow-1', 'overflow-auto', 'p-3']">
        <p v-for="index in 15" :key="index" :class="['mb-3', 'opacity-70']">{{ current.label }}, row {{ index }}: scroll down to hide the bar, up to show it.</p>
      </bc-container>
      <bc-bottom-navigation
        v-model:value="tab"
        :items="items"
        :hide-on-scroll="true"
        scroll-target="#example-content"
        @select="onSelect" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tab: 'home',
      items: [
        { value: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
        { value: 'search', label: 'Search', icon: 'magnify' },
        { value: 'inbox', label: 'Inbox', icon: 'email-outline', activeIcon: 'email', badge: 3 },
        { value: 'profile', label: 'Profile', icon: 'account-outline', activeIcon: 'account', badge: true }
      ]
    }
  },
  computed: {
    current () {
      return this.items.find(item => item.value === this.tab)
    }
  },
  methods: {
    // a click on the active item scrolls its page back to the top
    onSelect ({ item }) {
      if (item.value === this.tab) {
        document.querySelector('#example-content').scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }
}
</script>
