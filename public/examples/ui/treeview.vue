<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6">
        <bc-treeview :items="files" @item-click="clicked = $event" />
        <p :class="['mt-2', 'opacity-70']">Clicked: {{ clicked ? clicked.item.name : '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6">
        <!-- the checkboxes write `checked` into the items themselves -->
        <bc-treeview :items="backup" checkboxes :show-icon-file="false" />
        <p :class="['mt-2', 'opacity-70']">Back up: {{ checkedNames.join(', ') || 'nothing' }}</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicked: null,
      files: {
        item: { name: 'Projects' },
        expanded: true,
        children: [
          {
            item: { name: 'Website relaunch' },
            expanded: true,
            children: [
              { item: { name: 'brief.pdf', icon: 'file-pdf-box' } },
              { item: { name: 'budget.xlsx', icon: 'file-excel-box' } },
              { item: { name: 'moodboard.png', icon: 'file-image' } }
            ]
          },
          {
            item: { name: 'Archive' },
            children: [
              { item: { name: 'contracts-2025.zip', icon: 'folder-zip' } }
            ]
          },
          { item: { name: 'Confidential' }, disabled: true, children: [{ item: { name: 'salaries.xlsx' } }] },
          { item: { name: 'notes.md', icon: 'language-markdown' } }
        ]
      },
      backup: {
        item: { name: 'Home' },
        expanded: true,
        checked: false,
        children: [
          { item: { name: 'Documents' }, checked: true },
          { item: { name: 'Photos' }, checked: true },
          { item: { name: 'Downloads' }, checked: false },
          { item: { name: 'Music' }, checked: false }
        ]
      }
    }
  },
  computed: {
    checkedNames () {
      return [this.backup, ...this.backup.children].filter(entry => entry.checked).map(entry => entry.item.name)
    }
  }
}
</script>
