<template>
  <bc-container :class="['p-4']">
    <!-- searchable lists; the target's order can be changed with the buttons or alt + arrow keys -->
    <bc-transfer
      v-model:value="columns"
      label="Columns of the report"
      :labels="{ source: 'Available columns', target: 'Shown columns' }"
      :items="columnItems"
      filterable
      reorderable />
    <p :class="['my-3', 'text-sm', 'opacity-70']">Shown: {{ columns.join(', ') || 'none' }}</p>
    <bc-divider :class="['my-4']" />
    <!-- at most two, with the items' content from the slot -->
    <bc-transfer v-model:value="team" label="Pick up to two reviewers" :items="people" :max="2" :select-all="false" height="10rem" color="discovery" @move="onMove">
      <template v-slot:item="{ item }"><strong>{{ item.label }}</strong>, {{ item.role }}</template>
    </bc-transfer>
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ lastMove }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      columns: ['name', 'email'],
      columnItems: [
        { value: 'name', label: 'Name' },
        { value: 'email', label: 'Email', description: 'Work address' },
        { value: 'phone', label: 'Phone' },
        { value: 'department', label: 'Department' },
        { value: 'location', label: 'Location' },
        { value: 'salary', label: 'Salary (no access)', disabled: true }
      ],
      team: [],
      people: [
        { value: 1, label: 'Ada', role: 'design' },
        { value: 2, label: 'Ben', role: 'development' },
        { value: 3, label: 'Chloé', role: 'product' }
      ],
      lastMove: 'Nobody moved yet'
    }
  },
  methods: {
    onMove ({ values, to }) {
      this.lastMove = `Moved ${values.length} to the ${to} list`
    }
  }
}
</script>
