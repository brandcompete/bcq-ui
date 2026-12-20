<template>
  <bc-container :class="['p-4', 'flex', 'align-items-center']">
    <!-- the app's theme is <bc-app :dark="dark"> in App.vue, the root component; in your app, bind its own state
         (e.g. a Pinia store) instead of $root -->
    <bc-theme-toggle v-model:dark="$root.dark" storage-key="example-dark" view-transition size="lg" />
    <span :class="['ml-3']">The {{ $root.dark ? 'dark' : 'light' }} theme is on</span>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
