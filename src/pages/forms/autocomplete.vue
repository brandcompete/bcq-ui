<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.search" v-model:value="config.minChars" label="min-chars" :items="mapToDropdownArray(config.minCharsOptions)" :visible-items="config.minCharsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.filter" v-model:value="config.maxResults" label="max-results" :items="mapToDropdownArray(config.maxResultsOptions)" :visible-items="config.maxResultsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.debounce" label="debounce (ms)" :items="mapToDropdownArray(config.debounceOptions)" :visible-items="config.debounceOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.highlight" label="highlight" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.autoSelectFirst" label="auto-select-first" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="field in fields" :key="field.key" :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-autocomplete
                  v-model:value="field.value"
                  :items="field.items"
                  :load-items="field.loadItems"
                  :filter="field.filter"
                  :loading="field.loading"
                  :free-text="field.freeText"
                  :item-text="field.itemText"
                  :icon="field.icon"
                  :label="config.label ? field.label : null"
                  :hint="config.hint ? field.hint : null"
                  :placeholder="field.placeholder"
                  :color="config.color[0]"
                  :size="config.size[0]"
                  :min-chars="Math.max(field.minChars || 0, parseInt(config.minChars[0], 10))"
                  :max-results="parseInt(config.maxResults[0], 10)"
                  :debounce="parseInt(config.debounce[0], 10)"
                  :clearable="config.clearable"
                  :highlight="config.highlight"
                  :auto-select-first="config.autoSelectFirst"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
                  @select="onSelect(field, $event)"
                  @change="onChange"
                  @search="onSearch(field, $event)"
                  @error="onError">
                  <template v-if="field.key === 'cities'" v-slot:item="{ item, segments }">
                    <span :class="['autocomplete-demo-item']">
                      <bc-flag :code="(item.country_code || '').toLowerCase()" width="1.5em" />
                      <span :class="['truncate']"><span v-for="(segment, part) in segments" :key="part" :class="[segment.match ? 'bc-autocomplete-match' : null]">{{ segment.text }}</span></span>
                      <span :class="['opacity-50', 'truncate', 'ml-auto']">{{ [item.admin1, item.country].filter(part => part).join(', ') }}</span>
                    </span>
                  </template>
                  <template v-if="field.key === 'products'" v-slot:item="{ item, segments }">
                    <span :class="['autocomplete-demo-item']">
                      <img :src="item.thumbnail" alt="" width="28" height="28" loading="lazy" :class="['autocomplete-demo-thumbnail']" />
                      <span :class="['truncate']"><span v-for="(segment, part) in segments" :key="part" :class="[segment.match ? 'bc-autocomplete-match' : null]">{{ segment.text }}</span></span>
                      <span :class="['opacity-50', 'ml-auto']">${{ item.price }}</span>
                    </span>
                  </template>
                  <template v-if="field.key === 'cities'" v-slot:no-results="{ query }">
                    No city matches “{{ query }}”
                  </template>
                </bc-autocomplete>
                <bc-divider :class="['my-2']" />
                <bc-container :class="['text-center']">
                  <code-chunk>v-model:value: {{ JSON.stringify(field.value) }}</code-chunk>
                </bc-container>
                <bc-container :class="['text-center', 'mt-1']">
                  <code-chunk>@select: {{ field.selected }}</code-chunk>
                </bc-container>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-autocomplete v-model:value="validation.language" name="language" label="Language" icon="code-tags" :items="config.languages" :free-text="false" :min-chars="0" :rules="requiredRules" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-autocomplete v-model:value="validation.framework" name="framework" label="Framework" icon="layers-outline" :items="validationFrameworks" :min-chars="0" :rules="frameworkRules" />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { loadFlagIcons } from '../../helpers/flag-icons.js'

// free public APIs without a key: real cities (Open-Meteo) and demo products (DummyJSON)
const CITIES_API = 'https://geocoding-api.open-meteo.com/v1/search'
const PRODUCTS_API = 'https://dummyjson.com/products/search'

export default {
  name: 'PageBcAutocomplete',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the validation demo's values
      validation: {
        language: '',
        framework: ''
      },
      validationFrameworks: ['Angular', 'Astro', 'Nuxt', 'React', 'Svelte', 'Vue'],
      requiredRules: [
        'required'
      ],
      frameworkRules: [
        'required',
        value => this.validationFrameworks.includes(value) || 'Pick a framework from the list'
      ],
      fields: [],
      // the product searches started, so a slow older answer doesn't replace a newer one
      productRequests: 0
    }
  },
  mounted () {
    loadFlagIcons()
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        language: '',
        framework: ''
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.fields = [{
          key: 'languages',
          label: 'Language',
          hint: 'Local items, filtered and highlighted as you type',
          placeholder: 'e.g. script',
          icon: 'code-tags',
          items: data.config.languages,
          freeText: true,
          value: '',
          selected: null
        }, {
          key: 'cities',
          label: 'City',
          hint: 'load-items: searched on the Open-Meteo geocoding API',
          placeholder: 'At least 2 letters, e.g. Sofia',
          icon: 'city-variant-outline',
          loadItems: this.loadCities,
          itemText: item => item.name,
          minChars: 2,
          freeText: true,
          value: '',
          selected: null
        }, {
          key: 'products',
          label: 'Product',
          hint: '@search + items + loading: searched on DummyJSON',
          placeholder: 'e.g. phone',
          icon: 'shopping-outline',
          items: [],
          filter: false,
          loading: false,
          itemText: item => item.title,
          freeText: true,
          value: '',
          selected: null        }, {
          key: 'timezones',
          label: 'Time zone',
          hint: 'free-text off: only a suggestion is kept',
          placeholder: 'e.g. Berlin',
          icon: 'clock-outline',
          items: typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : data.config.timeZones,
          freeText: false,
          value: '',
          selected: null
        }]
      })
    },
    // load-items: returns a Promise of the suggestions; the component debounces, shows the loading state and drops
    // answers to older queries
    loadCities (query) {
      return fetch(`${CITIES_API}?count=10&language=en&format=json&name=${encodeURIComponent(query)}`)
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`)
          }
          return response.json()
        })
        .then(data => data.results || [])
    },
    // the search event: the page loads the suggestions itself and passes them as items (filter off, loading on meanwhile)
    onSearch (field, query) {
      this.log('@search', 'bc-autocomplete', query)
      if (field.key !== 'products') {
        return
      }
      const request = ++this.productRequests
      field.loading = true
      fetch(`${PRODUCTS_API}?limit=10&select=title,price,thumbnail&q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
          if (request === this.productRequests) {
            field.items = data.products || []
          }
        })
        .catch(this.onError)
        .then(() => {
          if (request === this.productRequests) {
            field.loading = false
          }
        })
    },
    onError (error) {
      this.log('@error', 'bc-autocomplete', String(error))
    },
    onSelect (field, item) {
      field.selected = typeof item === 'object' ? (item.name || item.title) : item
      this.log('@select', 'bc-autocomplete', item)
    },
    onChange ($event) {
      this.log('@change', 'bc-autocomplete', $event)
    }
  }
}
</script>
<style>
.autocomplete-demo-item
{
  display: flex;
  align-items: center;
  gap: 0.5em;
  width: 100%;
  min-width: 0;
}

.autocomplete-demo-thumbnail
{
  flex-shrink: 0;
  border-radius: 4px;
  object-fit: cover;
  background: rgba(127, 127, 127, 0.15);
}
</style>
