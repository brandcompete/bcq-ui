<template>
  <flat-card :class="[baseCss]" v-if="!hide.includes(subTitle)" :title="subTitle" :data-anchor="subTitle">
    <bc-grid>
      <bc-grid-col v-for="(item, index) in config.items" :xl="span(index, 3)" :lg="span(index, 3)" :md="span(index, 2)" :sm="span(index, 2)" :xs="12" :class="['p-1']">
        <bc-card elevation="none" :class="['text-center']">
          <bc-card-text>
            <bc-table-layout y-align="middle">
              <bc-table-layout-row>
                <bc-table-layout-cell :class="['w-full']" x-align="center">
                  <code-chunk>.{{ item }}</code-chunk>
                </bc-table-layout-cell>
                <bc-table-layout-cell x-align="right">
                  <bc-icon @click="copyClass(item)" :name="$icons.copy" :title="getLang.copy" :class="copyCodeIconCssClasses"/>
                </bc-table-layout-cell>
              </bc-table-layout-row>
            </bc-table-layout>
          </bc-card-text>
          <template v-if="showAsPropValue">
            <bc-divider :class="['mx-2']" />
            <bc-card-text>
              <code-chunk>"{{ item.replace(showAsPropValue, '') }}"</code-chunk>
            </bc-card-text>
          </template>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
  </flat-card>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'

export default {
  name: 'UtilityCssClassesOthers',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'utility-css-classes-others',
    }
  },
  props: {
    showAsPropValue: {
      type: String
    },
    config: {
      type: Object
    },
    subTitle: {
      type: String
    },
    hide: {
      type: Array,
      default: [
        'padding',
        'margin'
      ]
    }
  },
  methods: {
    span (index, perRow) {
      return this.gridColSpan(index, this.config.items.length, perRow)
    }
  }
}
</script>
