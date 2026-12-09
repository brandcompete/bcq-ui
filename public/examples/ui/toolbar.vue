<template>
  <bc-container :class="['p-4']">
    <bc-toolbar :class="['mb-4']">
      <bc-toolbar-icon>
        <bc-icon name="menu" />
      </bc-toolbar-icon>
      <bc-toolbar-title>Inbox</bc-toolbar-title>
      <bc-toolbar-actions>
        <!-- the actions cell is as narrow as its content: keep the buttons on one line -->
        <bc-container :class="['white-space-nowrap']">
          <bc-btn icon="magnify" variant="ghost" color="secondary" title="Search" :class="['ml-1']" />
          <bc-btn icon="bell" variant="ghost" color="secondary" title="Mark notifications as read" :class="['ml-1']" @click="unread = 0" />
        </bc-container>
      </bc-toolbar-actions>
    </bc-toolbar>
    <bc-toolbar color="discovery" variant="soft" elevation="none" :class="['mb-4']">
      <bc-toolbar-title>{{ selected }} files selected</bc-toolbar-title>
      <bc-toolbar-actions>
        <bc-container :class="['white-space-nowrap']">
          <bc-btn size="xs" variant="ghost" color="discovery" icon-left="download" :class="['ml-1']">Download</bc-btn>
          <bc-btn size="xs" variant="ghost" color="danger" icon-left="delete" :class="['ml-1']" @click="selected = 0">Delete</bc-btn>
        </bc-container>
      </bc-toolbar-actions>
    </bc-toolbar>
    <bc-toolbar color="info" variant="outline" size="sm" roundness="md" elevation="none">
      <bc-toolbar-icon>
        <bc-icon name="information" />
      </bc-toolbar-icon>
      <bc-toolbar-title font-weight="normal">You have {{ unread }} unread notifications.</bc-toolbar-title>
    </bc-toolbar>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: 3,
      unread: 5
    }
  }
}
</script>
