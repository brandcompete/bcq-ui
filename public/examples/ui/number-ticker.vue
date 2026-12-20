<template>
  <bc-container :class="['p-4']">
    <p :class="['text-4xl', 'font-bold', 'mb-2']">
      <bc-number-ticker :value="users" />
    </p>
    <p :class="['text-2xl', 'mb-4']">
      <bc-number-ticker :value="revenue" mode="roll" :format-options="{ style: 'currency', currency: 'EUR' }" />
    </p>
    <!-- a new value animates from the number shown -->
    <bc-btn variant="soft" @click="users += Math.round(Math.random() * 500); revenue = Math.round(Math.random() * 100000) / 100">New values</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      users: 12480,
      revenue: 482.75
    }
  }
}
</script>
