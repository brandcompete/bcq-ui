<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'mb-4']">
      <!-- the label follows the picked item -->
      <bc-split-btn v-model:value="exportFormat" :items="exportItems" icon-header />
      <!-- the label stays on the first item, the picked one is the action -->
      <bc-split-btn value="merge" :items="mergeItems" :update-label-on-value-update="false" color="success" variant="soft" items-dropdown-width="280px" @update:value="merge" />
      <bc-split-btn v-model:value="exportFormat" :items="exportItems" variant="outline" roundness="sm" disabled />
    </bc-container>
    <p :class="['opacity-70']">Export format: {{ exportFormat }}</p>
    <p :class="['opacity-70']">Last action: {{ lastAction || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      exportFormat: 'pdf',
      lastAction: null,
      exportItems: [
        { title: 'Export as PDF', value: 'pdf', iconLeft: 'file-pdf-box' },
        { title: 'Export as Excel', value: 'xlsx', iconLeft: 'file-excel-box' },
        { title: 'Export as CSV', value: 'csv', iconLeft: 'file-delimited' },
        { title: 'Export as Word', value: 'docx', iconLeft: 'file-word-box', disabled: true }
      ],
      mergeItems: [
        { title: 'Merge', subTitle: 'Keep every commit', value: 'merge' },
        { title: 'Squash and merge', subTitle: 'One commit on the base branch', value: 'squash' },
        { title: 'Rebase and merge', subTitle: 'Replay the commits', value: 'rebase' }
      ]
    }
  },
  methods: {
    merge (value) {
      const item = this.mergeItems.find(entry => entry.value === value)
      this.lastAction = `${item.title} at ${new Date().toLocaleTimeString()}`
    }
  }
}
</script>
