<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn color="danger" icon-left="delete-outline" @click="confirmVisible = true">Delete project</bc-btn>
      <bc-btn variant="soft" icon-left="information-outline" @click="infoVisible = true">What's new</bc-btn>
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">{{ status }}</p>
    <!-- persistent (default): only the buttons or the close icon dismiss it -->
    <bc-dialog-box v-model:visible="confirmVisible" title="Delete project?" icon="alert-outline" title-color="danger" min-width="360px" max-width="480px" :content-padding="['p-4']">
      <p :class="['mb-4']">"Website relaunch" and its 128 files will be deleted permanently. This can't be undone.</p>
      <bc-container :class="['flex', 'justify-content-end', 'gap-2']">
        <bc-btn variant="ghost" @click="confirmVisible = false">Cancel</bc-btn>
        <bc-btn color="danger" @click="remove">Delete</bc-btn>
      </bc-container>
    </bc-dialog-box>
    <!-- not persistent: a click on the backdrop closes it too -->
    <bc-dialog-box v-model:visible="infoVisible" title="What's new in 2.4" icon="gift-outline" title-color="info" :persistent="false" :title-divider="false" content-height="10rem" content-overflow="auto" :content-padding="['p-4']">
      <bc-container v-for="note in releaseNotes" :key="note" :class="['flex', 'align-items-center', 'gap-2', 'mb-2']">
        <bc-icon name="check-circle-outline" />
        {{ note }}
      </bc-container>
    </bc-dialog-box>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      confirmVisible: false,
      infoVisible: false,
      status: 'Project: Website relaunch',
      releaseNotes: [
        'Dark mode for the whole dashboard',
        'Faster search across all projects',
        'Export reports as CSV or PDF',
        'Keyboard shortcuts for common actions',
        'New integrations: Slack and Microsoft Teams'
      ]
    }
  },
  methods: {
    remove () {
      this.confirmVisible = false
      this.status = 'Project deleted.'
    }
  }
}
</script>
