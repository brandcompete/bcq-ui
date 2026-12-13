<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- one choice: only the leaves (cities) can be chosen, the field shows the path -->
        <bc-tree-select v-model:value="city" label="Office" placeholder="Choose a city" :items="locations" searchable show-path @change="onChange" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- several choices: a fully checked folder shows as one label -->
        <bc-tree-select v-model:value="permissions" label="Permissions" placeholder="No permissions" :items="permissionTree" multiple clearable open-all />
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-1']">
        <!-- lazy folders: their children load on first opening -->
        <bc-tree-select v-model:value="folder" label="Save to" placeholder="Choose a folder" :items="folders" :load-children="loadFolders" folders-selectable show-path path-separator=" / " />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-4']">City: {{ city }}, permissions: {{ permissions.join(', ') || 'none' }}, folder: {{ folder || 'none' }}</p>
    <p :class="['opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      city: null,
      permissions: ['billing.invoices', 'billing.export'],
      folder: null,
      status: 'Choose something',
      locations: [{
        label: 'Europe',
        children: [
          { label: 'Germany', children: [{ label: 'Berlin', value: 'berlin' }, { label: 'Munich', value: 'munich' }] },
          { label: 'France', children: [{ label: 'Lyon', value: 'lyon' }, { label: 'Paris', value: 'paris' }] }
        ]
      }, {
        label: 'Asia',
        children: [
          { label: 'Japan', children: [{ label: 'Osaka', value: 'osaka' }, { label: 'Tokyo', value: 'tokyo' }] }
        ]
      }],
      permissionTree: [{
        label: 'Users',
        value: 'users',
        children: [{ label: 'View users', value: 'users.view' }, { label: 'Invite users', value: 'users.invite' }]
      }, {
        label: 'Billing',
        value: 'billing',
        children: [{ label: 'View invoices', value: 'billing.invoices' }, { label: 'Export invoices', value: 'billing.export' }]
      }],
      folders: [
        { label: 'Documents', value: 'documents', lazy: true },
        { label: 'Pictures', value: 'pictures', lazy: true }
      ]
    }
  },
  methods: {
    // a stand-in for a server request
    loadFolders (item) {
      return new Promise(resolve => {
        setTimeout(() => resolve(['Archive', 'Shared'].map(name => ({ label: name, value: `${item.value}/${name.toLowerCase()}` }))), 500)
      })
    },
    onChange (value) {
      this.status = `Office changed to ${value}`
    }
  }
}
</script>
