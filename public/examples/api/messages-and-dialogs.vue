<template>
  <bc-container :class="['p-4']">
    <!-- the components $bcq talks to; usually rendered once in App.vue -->
    <bc-snackbar />
    <bc-notification />
    <bc-loading-overlay event-bus />
    <bc-confirm-dialog appearance="macos" />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn @click="save">Save</bc-btn>
      <bc-btn variant="soft" color="danger" @click="remove">Delete</bc-btn>
      <bc-btn variant="outline" @click="rename">Rename</bc-btn>
      <bc-btn variant="ghost" @click="share">Share</bc-btn>
    </bc-container>
    <p>File: {{ name }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      name: 'Quarterly report'
    }
  },
  methods: {
    // a pretend request: the loading overlay, then a snackbar
    save () {
      this.$bcq.loading(true, { message: 'Saving...' })
      setTimeout(() => {
        this.$bcq.loading(false)
        this.$bcq.snackbar('Saved', { color: 'success', autoCloseDelay: 3000 })
      }, 1000)
    },
    remove () {
      this.$bcq.confirm({ title: 'Delete the file?', message: 'This can\'t be undone.', confirmLabel: 'Delete', color: 'danger' }).then(confirmed => {
        if (confirmed) {
          this.$bcq.notify({ title: 'Deleted', text: `${this.name} is gone`, icon: 'delete-outline', dismissible: true, autoCloseDelay: 4000 })
        }
      })
    },
    // an alert has one button; its Promise resolves once it is closed
    share () {
      this.$bcq.alert({ title: 'Read only', message: 'This file is shared with you to view.' })
    },
    rename () {
      this.$bcq.prompt({ title: 'Rename', label: 'Name', value: this.name, rules: ['required'] }).then(name => {
        if (name !== null) {
          this.name = name
        }
      })
    }
  }
}
</script>
