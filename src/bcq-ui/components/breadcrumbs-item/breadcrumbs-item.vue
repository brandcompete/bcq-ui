<template>
  <li :class="componentCssClasses">
    <component :is="usesRouter ? 'router-link' : 'a'" v-bind="linkAttrs" :target="parent.target" :class="['inline-block']">
      <slot />
    </component>
    <span v-if="parent.divider" aria-hidden="true" v-html="parent.divider" :class="dividerCssClasses" />
  </li>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcBreadcrumbsItem',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('breadcrumbs-item')
    }
  },
  computed: {
    parent () {
      return this.$parent.$props
    },
    // use-router defaults to true; without vue-router installed the items are plain links
    usesRouter () {
      // read from the app config: this.$router itself warns when it isn't installed
      return this.parent.useRouter && !!this.$.appContext.config.globalProperties.$router
    },
    // <router-link> creates the href itself (with the router's base or hash), an href from here would replace it
    linkAttrs () {
      return this.usesRouter ? { to: this.to } : { href: this.to }
    },
    dividerCssClasses () {
      return [
        `${this.baseCss}-divider`,
        'inline-block',
        'ml-2',
        'opacity-50'
      ]
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.parent.underline ? 'underline' : null,
        'inline-block',
        'm-1',
        'white-space-nowrap'
      ]
    }
  },
  props: {
    to: {
      type: String,
      required: true
    }
  }
}
</script>
