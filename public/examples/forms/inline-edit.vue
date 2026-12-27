<template>
  <bc-container :class="['p-4']">
    <!-- click the text; enter or leaving the field saves, escape cancels -->
    <bc-inline-edit v-model:value="person.name" label="Name" :rules="[{ required: true, message: 'A name is needed' }]" :class="['mb-3']" />
    <bc-inline-edit v-model:value="person.age" label="Age" type="number" :rules="[{ min: 18 }]" :class="['mb-3']" />
    <!-- another field in the editor slot: choosing saves at once -->
    <bc-inline-edit v-model:value="person.status" label="Status" :class="['mb-3']">
      <template v-slot:editor="{ value, save }">
        <bc-dropdown :value="[value]" :items="statuses" :visible-items="3" @update:value="save($event[0])" />
      </template>
    </bc-inline-edit>
    <bc-inline-edit v-model:value="person.notes" label="Notes" multiline placeholder="Add a note" :class="['mb-3']" />
    <!-- saved on a server first (here a pretended one): "error" fails and keeps the field open -->
    <bc-inline-edit v-model:value="project" label="Project" :save="saveProject" size="lg" font-weight="semibold" />
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ person }} {{ project }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      person: { name: 'Ada Novak', age: 34, status: 'Active', notes: '' },
      project: 'Website relaunch',
      statuses: ['Active', 'On leave', 'Left'].map(value => ({ value, label: value }))
    }
  },
  methods: {
    saveProject (value) {
      return new Promise((resolve, reject) => {
        setTimeout(() => value === 'error' ? reject(new Error('The server said no')) : resolve(), 1000)
      })
    }
  }
}
</script>
