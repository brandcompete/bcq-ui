<template>
  <bc-container :class="['p-4']">
    <bc-data-table
      v-model:selected="selected"
      v-model:expanded="expanded"
      :headers="headers"
      :items="items"
      item-key="id"
      height="400px"
      :sticky-columns="1"
      expandable-rows
      filterable
      hoverable
      reorderable-columns
      resizable-columns
      searchable
      selectable-rows
      sortable
      zebra-rows>
      <!-- the detail panel under an expanded row -->
      <template v-slot:expanded="{ item }">
        <bc-container :class="['px-3', 'py-2', 'text-sm']">
          <strong>{{ item.name }}</strong> works remotely: {{ item.remote ? 'yes' : 'no' }}. Contact: {{ item.email }}, {{ item.city }}.
        </bc-container>
      </template>
    </bc-data-table>
    <p :class="['mt-4', 'opacity-70']">{{ selected.length }} selected, {{ expanded.length }} expanded</p>
  </bc-container>
</template>
<script>
const FIRST_NAMES = ['Ada', 'Grace', 'Linus', 'Margaret', 'Alan', 'Barbara', 'Dennis', 'Frances', 'Ken', 'Radia']
const LAST_NAMES = ['Lovelace', 'Hopper', 'Torvalds', 'Hamilton', 'Turing', 'Liskov', 'Ritchie', 'Allen', 'Thompson', 'Perlman']
const TEAMS = ['Design', 'Frontend', 'Backend', 'Platform']
const NOTES = ['Joined from the support team.', 'Leads the weekly planning.', 'Prefers written feedback and longer review cycles.', 'Mentors two new colleagues.']
const CITIES = ['Berlin', 'Lisbon', 'Sofia', 'Toronto', 'Osaka']

export default {
  name: 'PageExample',
  data () {
    return {
      selected: [],
      expanded: [],
      headers: [
        { value: 'name', label: 'Name' },
        { value: 'team', label: 'Team', filterType: 'select' },
        // aggregate: the average is shown in a totals row
        { value: 'age', label: 'Age', filterType: 'number', aggregate: 'avg' },
        // long texts wrap at max-column-width, or at the header's own maxWidth
        { value: 'notes', label: 'Notes', maxWidth: 260 },
        { value: 'joined', label: 'Joined', filterType: 'date', sortType: 'date' },
        { value: 'remote', label: 'Remote', filterType: 'boolean' },
        { value: 'email', label: 'Email' },
        { value: 'city', label: 'City', filterType: 'select' }
      ],
      // 1000 generated rows: the table only renders the visible ones
      items: Array.from({ length: 1000 }, (item, index) => ({
        id: index + 1,
        name: `${FIRST_NAMES[index % 10]} ${LAST_NAMES[(index * 7) % 10]}`,
        team: TEAMS[index % 4],
        age: 20 + (index * 13) % 45,
        joined: `20${10 + index % 16}-${String(1 + index % 12).padStart(2, '0')}-${String(1 + index % 28).padStart(2, '0')}`,
        notes: NOTES.slice(0, 1 + index % NOTES.length).join(' '),
        remote: index % 3 === 0,
        email: `${FIRST_NAMES[index % 10].toLowerCase()}.${LAST_NAMES[(index * 7) % 10].toLowerCase()}@example.com`,
        city: CITIES[index % 5]
      }))
    }
  }
}
</script>
