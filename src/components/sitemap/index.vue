<template>
  <bc-container :class="[baseCss]" v-if="config">
    <template v-if="toolbar">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showIconLeft" label="list-item-icon (left)" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showIconRight" label="list-item-icon (right)" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showListItemTitle" label="list-item-title" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showListItemSubTitle" label="list-item-sub-title" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.divider" label="divider" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
      </flat-card>
    </template>
    <flat-card :margin="toolbar ? ['mb-4'] : []">
      <bc-list v-if="config.items.length" :class="['sitemap-list']" :divider="config.divider" :clickable="config.clickable" :disabled="toolbar && config.disabledOptionsDropdownSelection[0] === 'disabled'" :inert="toolbar && config.disabledOptionsDropdownSelection[0] === 'inert'">
        <bc-list-item v-for="(item, index) in config.items" :key="index" :tag="config.itemTag" :to="item.path" :href="item.path" :title="itemMeta(item)">
          <bc-list-item-icon v-if="config.showIconLeft">
            <bc-icon :name="item.icon" />
          </bc-list-item-icon>
          <bc-list-item-content>
            <bc-list-item-content-title v-if="config.showListItemTitle">{{ itemMeta(item) }}</bc-list-item-content-title>
            <bc-list-item-content-sub-title :class="['uppercase', 'opacity-50']" font-size="xs" font-weight="semibold" v-if="config.showListItemSubTitle">{{ getLang[item.category] || getConfig.appName }}</bc-list-item-content-sub-title>
          </bc-list-item-content>
          <bc-list-item-icon v-if="config.showIconRight">
            <bc-icon name="chevron-double-right" />
          </bc-list-item-icon>
        </bc-list-item>
      </bc-list>
    </flat-card>
    <!-- on the list page: the code files below the demo, as on every other page -->
    <bc-grid v-if="toolbar">
      <code-files :code-files="config.codeFiles" />
    </bc-grid>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'Sitemap',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      baseCss: 'sitemap',
    }
  },
  props: {
    toolbar: {
      type: Boolean,
      default: false
    },
    metaFile: {
      type: String,
      default: '/sitemap'
    },
    additionalRoutes: {
      type: Array,
      default () {
        return [
          'getting-started',
          'content',
          'ui',
          'forms',
          'directives',
          'api',
          'about'
        ]
      }
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta(this.metaFile).then(data => {
        data.config.items = this.getRoutes.filter(item => item.render).concat(this.additionalRoutes.map(route => {
          return {
            name: `PageBc${this.capitalizeFirstLetter(route)}`,
            path: `/${route}`,
            icon: this.$icons[route] || 'home',
            meta: {
              pageTitle: this.getLang[route] || `${route} (not localized)`
            }
          }
        }))
        this.config = data.config
      })
    },
    itemMeta (item) {
      return item.meta ? item.meta.pageTitle : item.name
    }
  }
}
</script>
<style>
.sitemap-list [href="/:pathMatch(.*)*"],
.sitemap-list [href="/:category"]
{
  display: none;
}
</style>
