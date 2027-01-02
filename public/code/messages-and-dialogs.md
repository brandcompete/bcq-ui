// in any component: this.$bcq, created by app.use(BcqUi)
export default {
  data () {
    return {
      item: { name: 'Report.pdf' }
    }
  },
  methods: {
    save () {
      this.$bcq.loading(true, { message: 'Saving...' })
      return api.save(this.item)
        .then(() => this.$bcq.snackbar('Saved', { color: 'success', autoCloseDelay: 3000 }))
        .catch(() => this.$bcq.notify({ title: 'Not saved', text: 'Please try again', color: 'danger', icon: 'alert' }))
        .finally(() => this.$bcq.loading(false))
    },
    explain () {
      // resolves once closed; appearance: 'macos' for this call only
      this.$bcq.alert({ title: 'Read only', message: 'This file is shared with you to view.', appearance: 'macos' })
    },
    remove () {
      this.$bcq.confirm({
        title: 'Delete the file?',
        message: 'It can\'t be restored.',
        confirmLabel: 'Delete',
        color: 'danger'
      }).then(confirmed => {
        if (confirmed) {
          // ...
        }
      })
    },
    rename () {
      this.$bcq.prompt({
        title: 'Rename',
        label: 'Name',
        value: this.item.name,
        rules: ['required', { maxLength: 40 }]
      }).then(name => {
        // null when cancelled
        if (name !== null) {
          this.item.name = name
        }
      })
    }
  }
}
