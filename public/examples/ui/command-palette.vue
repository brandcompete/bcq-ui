<template>
  <bc-container :class="['p-4']">
    <bc-btn variant="soft" icon-left="magnify" @click="visible = true">
      Search commands ({{ shortcutLabel }})
    </bc-btn>
    <!-- mod+k (the default shortcut) is ⌘K on macOS and Ctrl+K elsewhere -->
    <bc-command-palette
      ref="palette"
      v-model:visible="visible"
      v-model:query="query"
      :items="items"
      placeholder="Search pages and actions…"
      width="520px"
      @select="onSelect">
      <template v-slot:empty="{ query }">
        No command matches “{{ query }}”
      </template>
    </bc-command-palette>
    <p :class="['mt-4', 'opacity-70']">Last command: {{ lastCommand || '-' }}</p>
    <p :class="['opacity-70']">Query: {{ query || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      query: '',
      lastCommand: null,
      shortcutLabel: '',
      items: [
        { label: 'Dashboard', value: 'dashboard', icon: 'view-dashboard-outline', group: 'Pages' },
        { label: 'Invoices', value: 'invoices', icon: 'receipt-text-outline', group: 'Pages', keywords: ['billing', 'payments'] },
        { label: 'Team members', value: 'team', icon: 'account-group-outline', group: 'Pages', description: '12 members' },
        { label: 'New invoice', value: 'new-invoice', icon: 'plus', group: 'Actions', shortcut: 'mod+shift+i' },
        { label: 'Export as CSV', value: 'export', icon: 'download', group: 'Actions', shortcut: 'mod+e' },
        { label: 'Invite member', value: 'invite', icon: 'account-plus-outline', group: 'Actions', description: 'Seat limit reached', disabled: true },
        { label: 'Sign out', value: 'sign-out', icon: 'logout', group: 'Account' }
      ]
    }
  },
  mounted () {
    this.shortcutLabel = this.$refs.palette.shortcutKeys().join('+')
  },
  methods: {
    onSelect (item) {
      this.lastCommand = item.label
    }
  }
}
</script>
