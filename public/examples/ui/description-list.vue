<template>
  <bc-container :class="['p-4']">
    <bc-description-list v-model:items="order" :columns="2">
      <template v-slot:value-status="{ value }">
        <bc-chip :dismissible="false" color="success" variant="soft" size="xs">{{ value }}</bc-chip>
      </template>
    </bc-description-list>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      order: [
        { name: 'number', label: 'Order', value: 'A-1042', copy: true },
        { name: 'status', label: 'Status', value: 'Paid' },
        { name: 'email', label: 'Email', value: 'jane@example.com', href: 'mailto:jane@example.com' },
        { name: 'gift', label: 'Gift wrap', value: false },
        // click the text to change it
        { name: 'notes', label: 'Notes', value: 'Leave at the front desk', editable: true, full: true }
      ]
    }
  }
}
</script>
