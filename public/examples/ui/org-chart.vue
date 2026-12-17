<template>
  <bc-container :class="['p-4']">
    <!-- a flat feed: each item names its parent's key -->
    <bc-org-chart
      v-model:selected="selected"
      :items="people"
      selection-mode="single"
      aria-label="Company"
      @node-click="onNodeClick" />
    <p :class="['mt-2', 'opacity-70']">Selected: {{ selected.join(', ') || '-' }}</p>
    <!-- nested children, a custom node and horizontal lines -->
    <bc-org-chart :items="departments" orientation="horizontal" line-style="dashed" aria-label="Departments" :class="['mt-4']">
      <template v-slot:node="{ item, descendants }">
        <strong>{{ item.label }}</strong>
        <span :class="['text-xs', 'opacity-70']">{{ descendants }} teams</span>
      </template>
    </bc-org-chart>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: [],
      people: [
        // several people in one box
        { key: 'ceo', label: 'Co-CEOs', color: 'primary', members: [{ label: 'Amelia Hart', title: 'Co-CEO' }, { label: 'Max Schneider', title: 'Co-CEO' }] },
        { key: 'cto', parent: 'ceo', label: 'Jonas Weber', title: 'CTO', color: 'info' },
        { key: 'cfo', parent: 'ceo', label: 'Priya Raman', title: 'CFO', color: 'success' },
        { key: 'eng', parent: 'cto', label: 'Lena Fischer', title: 'Engineering' },
        { key: 'design', parent: 'cto', label: 'Oscar Lind', title: 'Design' },
        { key: 'accounting', parent: 'cfo', label: 'David Novak', title: 'Accounting' }
      ],
      departments: {
        key: 'company',
        label: 'Company',
        children: [
          { key: 'product', label: 'Product', children: [{ key: 'web', label: 'Web' }, { key: 'mobile', label: 'Mobile' }] },
          { key: 'marketing', label: 'Marketing' }
        ]
      }
    }
  },
  methods: {
    onNodeClick ({ item }) {
      console.log('clicked', item.label)
    }
  }
}
</script>
