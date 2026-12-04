<template>
  <flat-card :title="setTitle" v-if="routes.length" :class="[baseCss]" :data-anchor="category">
    <bc-grid>
      <bc-grid-col :xs="span(route, 'xs')" :sm="span(route, 'sm')" :md="span(route, 'md')" :lg="span(route, 'lg')" :xl="span(route, 'xl')" v-for="route in routes" :class="['p-1', route.render ? null : 'hidden']">
        <bc-card elevation="none" tag="router-link" :href="`${route.path}/`" :to="route.path" :class="['text-center', route.render ? null : 'disabled']" :title="removeForVue(route.meta.pageTitle)">
          <bc-card-title font-weight="normal">{{ removeForVue(route.meta.pageTitle) }}</bc-card-title>
          <bc-divider />
          <bc-card-text :class="['p-3']">
            <bc-icon :name="route.icon" :size="3" />
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
  </flat-card>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'

// grid column span per breakpoint (12 / span = items per row)
const SPANS = {
  xs: 12,
  sm: 6,
  md: 6,
  lg: 4,
  xl: 3
}

export default {
  name: 'UiCategoryPage',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      routes: [],
      baseCss: 'ui-category-page',
    }
  },
  props: {
    category: {
      type: String,
      required: true
    },
    iconSize: {
      type: Number,
      default: 4
    },
    title: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    category () {
      this.init()
    }
  },
  computed: {
    // only these take a grid cell, the others are hidden
    visibleRoutes () {
      return this.routes.filter(route => route.render)
    },
    setTitle () {
      const category = this.category
      const lang = this.getLang
      return lang.uiCategoryPageTitle(lang[category], this.visibleRoutes.length, category)
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.routes = this.getRoutes.filter(route => route.category === this.category)
    },
    // the items of an incomplete last row share the full width: 1 item -> 12, 2 -> 6, 3 -> 4
    span (route, breakpoint) {
      const span = SPANS[breakpoint]
      const total = this.visibleRoutes.length
      const remainder = total % (12 / span)
      const position = this.visibleRoutes.indexOf(route)
      return remainder && position >= total - remainder ? 12 / remainder : span
    }
  }
}
</script>
