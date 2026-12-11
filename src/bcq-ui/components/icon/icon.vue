<template>
  <!-- decorative (screen readers would read the font glyph), unless it is a control: a role, a name, a link or a Tab stop
       (a focusable element must never be aria-hidden) -->
  <component :is="tag" :aria-hidden="isDecorative() ? 'true' : null" :class="componentCssClasses" :style="style" />
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcIcon',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('icon')
    }
  },
  computed: {
    componentCssClasses () {
      const provider = this.provider
      return [
        this.baseCss,
        provider,
        `${provider}-${this.name}`,
        'select-none',
        'line-height-1',
        'align-middle',
        'inline-block',
        'outline-none'
      ]
    },
    style () {
      const size = this.size
      return {
        fontSize: `${size}em`
      }
    }
  },
  props: {
    name: {
      type: String,
      default: 'home'
    },
    provider: {
      type: String,
      default: 'mdi'
    },
    size: {
      type: [
        Number,
        String
      ],
      default: 1.5
    },
    tag: {
      type: String,
      default: 'i'
    }
  },
  methods: {
    // $attrs isn't reactive, so this is a method, called on every render
    isDecorative () {
      const attrs = this.$attrs
      return !['role', 'aria-label', 'aria-labelledby', 'href', 'to', 'tabindex'].some(name => attrs[name] != null) && !['a', 'button'].includes(this.tag)
    }
  }
}
</script>