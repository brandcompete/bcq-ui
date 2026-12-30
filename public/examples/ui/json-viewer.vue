<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="query" label="Search" clearable :class="['mb-3']" />
    <bc-json-viewer :data="order" :query="query" :expand-depth="2" root-label="order" max-height="400px" @node-click="node => { path = node.pathText }">
      <!-- dates in the reader's own format, everything else as it is -->
      <template #value="{ value, text, name }">
        <span v-if="name === 'createdAt'">{{ new Date(value).toLocaleString() }}</span>
        <template v-else>{{ text }}</template>
      </template>
    </bc-json-viewer>
    <p :class="['text-sm']">Path: {{ path }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      query: '',
      path: '',
      order: {
        id: 1042,
        createdAt: '2026-12-30T09:41:07Z',
        customer: { name: 'Ada Lovelace', email: 'ada@example.com' },
        items: [
          { title: 'Keyboard', price: 89.9 },
          { title: 'Mouse', price: 39 }
        ],
        coupon: null,
        paid: true
      }
    }
  }
}
</script>
