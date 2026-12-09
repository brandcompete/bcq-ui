<template>
  <bc-container :class="['p-4']">
    <bc-data-table
      v-model:selected="selected"
      :headers="headers"
      :items="items"
      item-key="id"
      height="400px"
      filterable
      hoverable
      reorderable-columns
      resizable-columns
      searchable
      selectable-rows
      sortable
      zebra-rows />
    <p :class="['mt-4', 'opacity-70']">{{ selected.length }} selected</p>
  </bc-container>
</template>
<script>
const FIRST_NAMES = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara', 'Dennis', 'Frances', 'Ken', 'Radia']
const LAST_NAMES = ['Lovelace', 'Hopper', 'Torvalds', 'Hamilton', 'Turing', 'Liskov', 'Ritchie', 'Allen', 'Thompson', 'Perlman']
const TEAMS = ['Design', 'Frontend', 'Backend', 'Platform']

export default {
  name: 'PageExample',
  data () {
    return {
      selected: [],
      headers: [
        { value: 'name', label: 'Name' },
        { value: 'team', label: 'Team', filterType: 'select' },
        { value: 'age', label: 'Age', filterType: 'number' },
        { value: 'joined', label: 'Joined', filterType: 'date', sortType: 'date' },
        { value: 'remote', label: 'Remote', filterType: 'boolean' }
      ],
      // 1000 generated rows: the table only renders the visible ones
      items: Array.from({ length: 1000 }, (item, index) => ({
        id: index + 1,
        name: `${FIRST_NAMES[index % 10]} ${LAST_NAMES[(index * 7) % 10]}`,
        team: TEAMS[index % 4],
        age: 20 + (index * 13) % 45,
        joined: `20${10 + index % 16}-${String(1 + index % 12).padStart(2, '0')}-${String(1 + index % 28).padStart(2, '0')}`,
        remote: index % 3 === 0
      }))
    }
  }
}
</script>
