<template>
  <bc-container :class="[baseCss, 'mt-1']">
    <!-- filters the rows by name only (not by type, default or description) -->
    <!-- the search and the column names stick below the site's header while a long table scrolls by -->
    <bc-container v-if="tab" ref="search-bar" :class="['p-1', 'pt-2', `${baseCss}-search`]">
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
    // the column names stick below the search, whose height depends on the field's size
    if (typeof ResizeObserver !== 'undefined') {
      this.searchObserver = new ResizeObserver(entries => {
        this.$el.style.setProperty('--documentation-grid-search-height', `${Math.round(entries[0].borderBoxSize[0].blockSize)}px`)
      })
      this.observeSearch()
    }
  },
  updated () {
    this.observeSearch()
  },
  beforeUnmount () {
    if (this.searchObserver) {
      this.searchObserver.disconnect()
    }
  },
  methods: {
    // the search bar exists only with a tab, so it is (re)observed when it appears
    observeSearch () {
      const bar = this.$refs['search-bar'] && this.$refs['search-bar'].$el
      if (!this.searchObserver || bar === this.observedBar) {
        return
      }
      this.searchObserver.disconnect()
      this.observedBar = bar
      if (bar) {
        this.searchObserver.observe(bar)
      }
    },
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

/* sticky needs the page as its scroll container: bc-tabs' panels scroll (overflow: auto), which on wider screens is
   lifted for the documentation tables; on phones the panels keep scrolling sideways (the tables are wider there) and
   nothing sticks */
@media (min-width: 768px)
{
  .bc-tabs-tabs-panels:has(> .bc-tabs-panel > .documentation-grid),
  .bc-tabs-tabs-panels:has(.documentation-grid)
  {
    overflow: visible;
  }
}

/* sticky below the site's header (bc-layout's header-height); opaque, so rows scroll under them */
.documentation-grid
{
  --documentation-grid-top: 42px;
  --documentation-grid-background: var(--bg-theme-light);
}

.bc-app-theme-dark .documentation-grid
{
  --documentation-grid-background: var(--bg-theme-dark);
}

.documentation-grid .documentation-grid-search
{
  position: sticky;
  top: var(--documentation-grid-top);
  z-index: 2;
  background: var(--documentation-grid-background);
}

/* the cells stick, not the row (table rows can't); the row's bottom border is drawn by the cells while stuck */
.documentation-grid .table-layout-thead > .bc-table-layout-cell
{
  position: sticky;
  top: calc(var(--documentation-grid-top) + var(--documentation-grid-search-height, 0px));
  z-index: 1;
  background: var(--documentation-grid-background);
  box-shadow: inset 0 -4px 0 var(--border-color-light);
}

.bc-app-theme-dark .documentation-grid .table-layout-thead > .bc-table-layout-cell
{
  box-shadow: inset 0 -4px 0 var(--border-color-dark);
}
</style>
