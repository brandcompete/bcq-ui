<script>
import {
  Comment,
  h
} from 'vue'

// the slot's text, through the fragments and comments v-if/v-for leave in it
const textOf = nodes => nodes.map(node => {
  if (node.type === Comment) {
    return ''
  }
  return Array.isArray(node.children) ? textOf(node.children) : node.children || ''
}).join('')

export default {
  name: 'BcReactiveStyle',
  render () {
    // as innerHTML: a server escapes text children (> and quotes in selectors), which a <style> takes literally;
    // unescaped, only its own closing tag must not get through
    return h('style', { innerHTML: textOf(this.$slots.default()).replace(/<\/(style)/gi, '<\\/$1') })
  }
}
</script>
