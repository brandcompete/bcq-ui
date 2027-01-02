<template>
  <bc-container :class="['p-4']">
    <!-- the actions that don't fit move into a menu: make the window narrow -->
    <bc-toolbar :class="['mb-4']">
      <bc-toolbar-icon>
        <bc-icon name="file-document" />
      </bc-toolbar-icon>
      <bc-toolbar-title :sub-title="message">Annual report</bc-toolbar-title>
      <bc-toolbar-actions arrow-keys aria-label="Document" :items="actions" @click:item="message = `${$event.label} pressed`" />
    </bc-toolbar>
    <!-- select mails: the toolbar shows their number and what can be done with them -->
    <bc-toolbar :selected="selected.length" selected-color="primary" sticky elevate-on-scroll :class="['mb-2']" @update:selected="clear">
      <bc-toolbar-title>Inbox</bc-toolbar-title>
      <template #selection>
        <bc-toolbar-actions :items="selectionActions" @click:item="onSelectionAction" />
      </template>
    </bc-toolbar>
    <bc-checkbox v-for="mail in mails" :key="mail.id" v-model:checked="mail.checked" :label="mail.subject" :class="['p-2']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: 'Nothing pressed yet',
      actions: [
        { value: 'undo', label: 'Undo', icon: 'undo' },
        { value: 'redo', label: 'Redo', icon: 'redo' },
        { value: 'print', label: 'Print', icon: 'printer', divider: true },
        { value: 'share', label: 'Share', icon: 'share-variant' },
        { value: 'download', label: 'Download', icon: 'download' }
      ],
      selectionActions: [
        { value: 'read', label: 'Mark as read', icon: 'email-open' },
        { value: 'delete', label: 'Delete', icon: 'delete' }
      ],
      mails: [
        { id: 1, subject: 'Your invoice for January', checked: false },
        { id: 2, subject: 'Lunch on Friday?', checked: false },
        { id: 3, subject: 'Minutes of the meeting', checked: false }
      ]
    }
  },
  computed: {
    selected () {
      return this.mails.filter(mail => mail.checked)
    }
  },
  methods: {
    clear () {
      this.mails.forEach(mail => {
        mail.checked = false
      })
    },
    onSelectionAction (item) {
      if (item.value === 'delete') {
        this.mails = this.mails.filter(mail => !mail.checked)
      } else {
        this.clear()
      }
    }
  }
}
</script>
