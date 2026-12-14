<template>
  <bc-container :class="componentCssClasses">
    <!-- truncate: the text in a grid item, so the title can shrink (see the style) -->
    <div v-if="truncate" :class="[`${baseCss}-text`, 'truncate']">
      <slot />
    </div>
    <slot v-else />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcListItemContentSubTitle',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('list-item-content-sub-title')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeFontSize(this.fontSize),
        this.makeFontWeight(this.fontWeight),
        this.truncate ? `${this.baseCss}-truncate` : null
      ]
    }
  },
  props: {
    fontSize: {
      type: String,
      default: 'xs'
    },
    fontWeight: {
      type: String,
      default: 'normal'
    },
    truncate: {
      type: Boolean,
      default: true
    }
  }
}
</script>
<style>
/* the list is a layout table, which never gets narrower than its content's minimum width: a nowrap text would be its
   own minimum and stretch the list instead of being cut. as a grid with a minmax(0, max-content) column the title's
   minimum is 0 and its preferred width the whole text, so lists sized by their items (menus) keep the full text,
   and narrower ones (a sidebar) cut it with an ellipsis */
.bc-list-item-content-sub-title.bc-list-item-content-sub-title-truncate
{
  display: grid;
  grid-template-columns: minmax(0, max-content);
  /* text set with v-text replaces the inner element: then it stays on one line, cut without an ellipsis */
  white-space: nowrap;
  overflow: hidden;
}
</style>
