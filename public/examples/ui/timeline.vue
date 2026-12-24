<template>
  <bc-container :class="['p-4']">
    <bc-timeline :items="releases" position="alternate" bar-style="dashed" marker-clickable @marker-click="selected = $event" :class="['mb-4']" />
    <p :class="['opacity-70']">{{ selected ? `Clicked: ${selected.label.date}, ${selected.label.tagline}` : 'Click a marker' }}</p>
    <bc-timeline :items="order" horizontal position="right" color="success" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: null,
      releases: [
        { label: { date: 'MARCH 2026', tagline: 'Version 3.0', dateSize: 'lg' }, event: { text: 'New theming system with CSS variables and a dark mode for every component.' } },
        { label: { date: 'JANUARY 2026', tagline: 'Version 2.4' }, event: { text: 'Data table with sorting, search and virtual scrolling.' } },
        { label: { date: 'OCTOBER 2025', tagline: 'Version 2.0' }, event: { text: 'Rewritten for Vue 3, with the Options API kept for every component.' } }
      ],
      order: [
        { label: { date: 'Monday', tagline: 'Ordered' }, event: { text: 'Order #10482 confirmed and paid.' } },
        { label: { date: 'Yesterday', tagline: 'Shipped' }, event: { text: 'Handed over to the carrier in Hamburg.' } },
        { label: { date: 'Today, 09:12', tagline: 'Out for delivery' }, event: { text: 'Arrives before 6 pm.' } },
        { label: { date: 'Today', tagline: 'Delivered' }, event: { text: 'Waiting for the parcel.' }, barStyle: 'dashed', filled: false }
      ]
    }
  }
}
</script>
