<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="search" placeholder="Search" :clearable="true" :class="['mb-2']" />
        <bc-treeview v-model:active="active" :items="files" :search="search" :open-all="true" aria-label="Files">
          <template v-slot:append="{ item }">
            <span v-if="item.size" :class="['text-xs', 'opacity-50', 'pl-2']">{{ item.size }}</span>
          </template>
        </bc-treeview>
        <p :class="['mt-2', 'opacity-70']">Active: {{ active || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- checking a folder checks everything inside it; the model holds the leaves -->
        <bc-treeview v-model:selected="backup" :items="folders" :checkboxes="true" :activatable="false" :show-icons="false" :open-all="true" aria-label="Back up" />
        <p :class="['mt-2', 'opacity-70']">Back up: {{ backup.join(', ') || 'nothing' }}</p>
        <!-- folders that load their children when opened -->
        <bc-treeview :items="servers" :load-children="loadChildren" :class="['mt-4']" aria-label="Servers" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      search: '',
      active: 'brief',
      backup: ['documents/cv', 'photos/alps'],
      files: [
        {
          value: 'relaunch',
          label: 'Website relaunch',
          children: [
            { value: 'brief', label: 'brief.pdf', icon: 'file-pdf-box', size: '1.2 MB' },
            { value: 'budget', label: 'budget.xlsx', icon: 'file-excel-box', size: '48 KB' },
            { value: 'moodboard', label: 'moodboard.png', icon: 'file-image', size: '6.1 MB' }
          ]
        },
        {
          value: 'archive',
          label: 'Archive',
          children: [
            { value: 'contracts', label: 'contracts-2025.zip', icon: 'folder-zip', size: '22 MB' }
          ]
        },
        { value: 'confidential', label: 'Confidential', disabled: true, children: [{ value: 'salaries', label: 'salaries.xlsx' }] },
        { value: 'notes', label: 'notes.md', icon: 'language-markdown', size: '2 KB' }
      ],
      folders: [
        {
          value: 'documents',
          label: 'Documents',
          children: [
            { value: 'documents/cv', label: 'cv.pdf' },
            { value: 'documents/taxes', label: 'taxes.pdf' }
          ]
        },
        {
          value: 'photos',
          label: 'Photos',
          children: [
            { value: 'photos/alps', label: 'alps.jpg' },
            { value: 'photos/lake', label: 'lake.jpg' }
          ]
        },
        { value: 'music', label: 'Music' }
      ],
      servers: [
        { value: 'eu', label: 'eu-central', icon: 'server-network', lazy: true },
        { value: 'us', label: 'us-east', icon: 'server-network', lazy: true }
      ]
    }
  },
  methods: {
    // a fake request: three machines per region, after half a second
    loadChildren (item) {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve([1, 2, 3].map(index => ({ value: `${item.value}-${index}`, label: `${item.label}-${index}`, icon: 'server' })))
        }, 500)
      })
    }
  }
}
</script>
