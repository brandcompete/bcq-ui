<template>
  <div :class="componentCssClasses">
    <template v-if="hasSubTitle">
      <div :class="[`${baseCss}-text`]"><slot /></div>
      <div :class="[`${baseCss}-sub-title`, 'font-normal']"><slot name="sub-title">{{ subTitle }}</slot></div>
    </template>
    <!-- without a wrapper: v-text on the component replaces everything in here -->
    <slot v-else />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import toolbarPart from '../toolbar/mixins/toolbar-part.js'

export default {
  name: 'BcToolbarTitle',
  mixins: [
    methods,
    toolbarPart
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('toolbar-title')
    }
  },
  props: {
    fontWeight: {
      type: String,
      default: 'semibold'
    },
    subTitle: {
      type: String
    },
    truncate: {
      type: Boolean,
      default: true
    },
    width: {
      type: String,
      default: 'w-full'
    },
    xAlign: {
      type: String,
      default: 'left'
    }
  },
  computed: {
    hasSubTitle () {
      return Boolean(this.subTitle || this.$slots['sub-title'])
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.truncate ? `${this.baseCss}-truncate` : null,
        `text-${this.xAlign}`,
        this.width,
        this.partPadding,
        this.makeFontWeight(this.fontWeight)
      ]
    }
  }
}
</script>
<style>
.bc-toolbar-title
{
  min-width: 4em;
  overflow-wrap: anywhere;
}

/* takes the space the other parts leave, so it gives way before the actions do, down to a few letters */
.bc-toolbar-title.w-full
{
  flex: 9999 1 0;
}

/* clip, only sideways: the focus rings and shadows of controls in the title stay whole */
.bc-toolbar-title-truncate,
.bc-toolbar-title-truncate > .bc-toolbar-title-text,
.bc-toolbar-title-truncate > .bc-toolbar-title-sub-title
{
  overflow-x: clip;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bc-toolbar-title .bc-toolbar-title-sub-title
{
  font-size: .8em;
  line-height: 1.3;
  opacity: .8;
}
</style>
