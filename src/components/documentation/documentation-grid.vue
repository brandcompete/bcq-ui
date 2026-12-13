<template>
  <bc-container :class="[baseCss, 'mt-1']">
    <!-- filters the rows by name only (not by type, default or description) -->
    <bc-container v-if="tab" :class="['p-1', 'pt-2']">
      <bc-text-field
        ref="search"
        v-model:value="search"
        clearable
        size="sm"
        autocomplete="off"
        :spellcheck="false"
        :icon-left="$icons.search"
        :placeholder="searchLabel" />
    </bc-container>
    <bc-table-layout v-if="tab && rows.length" :class="['text-sm']" y-align="middle">
      <bc-table-layout-row :class="['font-semibold', 'uppercase', 'table-layout-thead']">
        <bc-table-layout-cell v-for="(header, index) in types[type]" :key="index" :class="['p-1', 'py-2', `header-${header.toLowerCase()}`, 'white-space-nowrap', ['description'].includes(header) ? 'w-5' : null]" v-text="label(header)" />
      </bc-table-layout-row>
      <bc-table-layout-row v-for="[item, values] in rows" :key="item" :class="['table-layout-tr']">
        <bc-table-layout-cell v-html="item" :class="['white-space-nowrap', 'code', 'p-1', 'py-2']" />
        <bc-table-layout-cell v-for="(value, index) in values" :key="index" :class="['p-1']">
          <div :class="[index < values.length - 1 ? 'code' : null]" v-html="value" />
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <bc-container v-else-if="tab" :class="['p-2', 'opacity-70', 'text-sm']" role="status" v-text="getLang.noDocumentationMatches(search)" />
  </bc-container>
</template>
<script>
import computed from '../../mixins/computed.js'

export default {
  name: 'DocumentationGrid',
  mixins: [
    computed
  ],
  data () {
    return {
      baseCss: 'documentation-grid',
      search: ''
    }
  },
  watch: {
    // another component or page: a new table, an empty search
    tab () {
      this.search = ''
    }
  },
  computed: {
    searchLabel () {
      return this.getLang.searchDocumentationTab(this.label(this.type))
    },
    // the rows whose name matches: tags, case, dashes and other separators ignored (icon-left finds iconLeft too)
    rows () {
      const entries = Object.entries(this.tab || {})
      const query = this.normalize(this.search)
      return query ? entries.filter(([name]) => this.normalize(name).includes(query)) : entries
    }
  },
  props: {
    tab: {
      type: Object
    },
    type: {
      type: String
    },
    types: {
      type: Object,
      default () {
        return {
          props: ['name', 'type', 'required', 'defaultValue', 'description'],
          slots: ['name', 'description'],
          events: ['event', 'returns', 'description'],
          methods: ['method', 'returns', 'description']
        }
      }
    }
  },
  mounted () {
    // the text field doesn't pass aria-label to its input
    const search = this.$refs.search
    if (search && search.$refs.input) {
      search.$refs.input.setAttribute('aria-label', this.searchLabel)
    }
  },
  methods: {
    normalize (text) {
      return String(text || '').replace(/<[^>]*>/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
    },
    label (header) {
      return this.getLang[header] || header
    }
  }
}
</script>
<style>
.documentation-grid .bc-table-layout-cell:first-of-type code,
.documentation-grid .bc-table-layout-cell:last-of-type code
{
  opacity: .5;
}

.documentation-grid a
{
  text-decoration: underline;
}
</style>
