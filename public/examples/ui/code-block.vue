<template>
  <bc-container :class="['p-4']">
    <bc-code-block
      title="greeting.js"
      language="javascript"
      highlight-lines="3"
      line-numbers
      show-language
      :code="code"
      :highlighter="highlight" />
  </bc-container>
</template>
<script>
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'

// only the languages you need
hljs.registerLanguage('javascript', javascript)

export default {
  name: 'PageExample',
  data () {
    return {
      code: [
        '// says hello',
        'export function greet (name = \'world\') {',
        '  return `Hello, ${name}!`',
        '}'
      ].join('\n')
    }
  },
  methods: {
    // once for the whole app instead: app.use(BcqUi, { defaults: { BcCodeBlock: { highlighter } } })
    highlight (code, language) {
      return hljs.highlight(code, { language }).value
    }
  }
}
</script>
