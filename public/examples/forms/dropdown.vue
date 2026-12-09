<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- the value is always an array, also for a single selection -->
        <bc-dropdown v-model:value="country" :items="countries" label="Country" icon="earth" searchable hint="Type to filter" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ country.join(', ') || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-dropdown v-model:value="toppings" :items="pizzaToppings" label="Toppings" icon="pizza" multiple :header-items="2" :error="toppings.length > 3" :hint="toppings.length > 3 ? 'At most 3 toppings' : 'Pick up to 3'" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ toppings.join(', ') || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- long lists are virtualized; label-key/value-key read other item fields -->
        <bc-dropdown v-model:value="employee" :items="employees" label-key="name" value-key="id" label="Assignee" icon="account" searchable fuzzy-search :visible-items="6" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-dropdown :value="['eu-central']" :items="regions" label="Region (locked)" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    // 144 people from every first/last name combination
    const first = ['Anna', 'Ben', 'Clara', 'David', 'Elena', 'Felix', 'Greta', 'Hugo', 'Ida', 'Jonas', 'Lena', 'Max']
    const last = ['Bauer', 'Fischer', 'Hoffmann', 'Ivanova', 'Klein', 'Meyer', 'Novak', 'Petrov', 'Schulz', 'Wagner', 'Weber', 'Wolf']
    return {
      country: ['de'],
      toppings: ['mozzarella', 'basil'],
      employee: [],
      countries: [
        { label: 'Austria', value: 'at' },
        { label: 'Bulgaria', value: 'bg' },
        { label: 'France', value: 'fr' },
        { label: 'Germany', value: 'de' },
        { label: 'Italy', value: 'it' },
        { label: 'Netherlands', value: 'nl' },
        { label: 'Spain', value: 'es' },
        { label: 'Switzerland', value: 'ch' }
      ],
      pizzaToppings: [
        { label: 'Mozzarella', value: 'mozzarella' },
        { label: 'Basil', value: 'basil' },
        { label: 'Mushrooms', value: 'mushrooms' },
        { label: 'Olives', value: 'olives' },
        { label: 'Pineapple (sold out)', value: 'pineapple', disabled: true },
        { label: 'Salami', value: 'salami' }
      ],
      employees: first.flatMap((firstName, i) => last.map((lastName, j) => ({ id: i * last.length + j + 1, name: `${firstName} ${lastName}` }))),
      regions: [
        { label: 'EU Central (Frankfurt)', value: 'eu-central' },
        { label: 'US East (Virginia)', value: 'us-east' }
      ]
    }
  }
}
</script>
