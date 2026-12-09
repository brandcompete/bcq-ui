<template>
  <bc-container :class="['p-4']">
    <bc-timeline :items="releases" marker-clickable @marker-click="selected = $event" :class="['mb-4']" />
    <p :class="['opacity-70']">{{ selected ? `Clicked: ${selected.label.date}, ${selected.label.tagline}` : 'Click a marker' }}</p>
    <bc-timeline :items="order" color="success" variant="soft" marker-roundness="full" :bar-width="2" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      releases: [
        { label: { date: 'MARCH 2026', tagline: 'Version 3.0', dateSize: 'lg', icon: 'rocket-launch' }, event: { text: 'New theming system with CSS variables and a dark mode for every component.' } },
        { label: { date: 'JANUARY 2026', tagline: 'Version 2.4', icon: 'table' }, event: { text: 'Data table with sorting, search and virtual scrolling.' } },
        { label: { date: 'OCTOBER 2025', tagline: 'Version 2.0', icon: 'vuejs' }, event: { text: 'Rewritten for Vue 3, with the Options API kept for every component.' } }
      ],
      order: [
        { label: { date: 'Today, 09:12', tagline: 'Out for delivery', icon: 'truck-delivery' }, event: { text: 'The parcel is on its way and arrives before 6 pm.' } },
        { label: { date: 'Yesterday', tagline: 'Shipped', icon: 'package-variant' }, event: { text: 'Handed over to the carrier in Hamburg.' } },
        { label: { date: 'Monday', tagline: 'Ordered', icon: 'cart-check' }, event: { text: 'Order #10482 confirmed and paid.' } }
      ]
    }
  }
}
</script>
