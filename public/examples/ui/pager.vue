<template>
  <bc-container :class="['p-4']">
    <!-- v-model:page is zero-based -->
    <bc-pager v-model:page="page" :pages="10" />
    <p :class="['mt-2', 'mb-6', 'text-center', 'opacity-70']">Page {{ page + 1 }} of 10</p>
    <bc-pager v-model:page="bigPage" :pages="100" :visible-pages="7" ellipsis color="discovery" variant="soft" />
    <p :class="['mt-2', 'mb-6', 'text-center', 'opacity-70']">Page {{ bigPage + 1 }} of 100 (7 slots with ellipses)</p>
    <bc-pager v-model:page="smallPage" :pages="5" :first-last-buttons="false" align="right" variant="outline" size="md" />
    <bc-pager v-model:page="smallPage" :pages="5" :class="['mt-4']" disabled />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      page: 0,
      bigPage: 49,
      smallPage: 2
    }
  }
}
</script>
