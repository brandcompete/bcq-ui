<template>
  <bc-container :class="['p-4']">
    <bc-diff-viewer :before="before" :after="after" before-label="Draft" after-label="Final" :class="['mb-4']" />
    <!-- objects are compared as formatted JSON -->
    <bc-diff-viewer :before="oldUser" :after="newUser" mode="unified" :context="1" sort-keys />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      before: 'Dear customer,\n\nyour order has been shipped.\nIt arrives on Monday.\n\nKind regards',
      after: 'Dear Ada,\n\nyour order has been shipped.\nIt arrives on Tuesday.\nTrack it with the link below.\n\nKind regards',
      oldUser: { name: 'Grace', role: 'editor', active: true },
      newUser: { active: true, name: 'Grace', role: 'admin' }
    }
  }
}
</script>
