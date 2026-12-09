<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-2']">
      <bc-chip v-for="tag in tags" :key="tag.label" v-model:visible="tag.visible" variant="soft" icon="tag-outline">{{ tag.label }}</bc-chip>
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">Tags: {{ tags.filter(tag => tag.visible).map(tag => tag.label).join(', ') || 'none' }}</p>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-chip :dismissible="false" color="success" icon="check-circle">Paid</bc-chip>
      <bc-chip :dismissible="false" color="caution" variant="soft" icon="clock-outline">Pending</bc-chip>
      <bc-chip :dismissible="false" color="danger" variant="outline" icon="alert-circle-outline">Overdue</bc-chip>
      <bc-chip :dismissible="false" color="info" variant="ghost" uppercase font-weight="semibold" font-size="xs">Beta</bc-chip>
      <bc-chip :dismissible="false" disabled>Archived</bc-chip>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-chip
        v-for="size in sizes"
        :key="size"
        :dismissible="false"
        :variant="size === selectedSize ? 'solid' : 'outline'"
        clickable
        color="secondary"
        width="4rem"
        @click="selectedSize = size">{{ size }}</bc-chip>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Size: {{ selectedSize }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tags: [
        { label: 'Vue', visible: true },
        { label: 'JavaScript', visible: true },
        { label: 'CSS', visible: true },
        { label: 'Accessibility', visible: true }
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      selectedSize: 'M'
    }
  }
}
</script>
