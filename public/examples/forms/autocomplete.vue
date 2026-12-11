<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-autocomplete v-model:value="language" label="Language" :items="languages" clearable @select="picked = $event" />
        <p :class="['mt-2', 'opacity-70']">Picked: {{ picked }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-autocomplete
          v-model:value="city"
          label="City"
          hint="Searched on the free Open-Meteo geocoding API"
          :min-chars="2"
          :load-items="loadCities"
          :item-text="item => item.name">
          <template v-slot:item="{ item, segments }">
            <span :class="['flex', 'w-full']">
              <span><span v-for="(segment, index) in segments" :key="index" :class="[segment.match ? 'font-bold' : null]">{{ segment.text }}</span></span>
              <span :class="['ml-auto', 'pl-2', 'opacity-50']">{{ item.country }}</span>
            </span>
          </template>
        </bc-autocomplete>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
const CITIES_API = 'https://geocoding-api.open-meteo.com/v1/search'

export default {
  name: 'PageExample',
  data () {
    return {
      language: '',
      picked: null,
      languages: ['JavaScript', 'TypeScript', 'Python', 'Ruby', 'PHP', 'Java', 'Kotlin', 'C', 'C++', 'C#', 'Go', 'Rust', 'Swift', 'Dart', 'Elixir', 'Haskell'],
      city: ''
    }
  },
  methods: {
    loadCities (query) {
      return fetch(`${CITIES_API}?count=10&language=en&format=json&name=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => data.results || [])
    }
  }
}
</script>
