<template>
  <bc-container :class="componentCssClasses" v-if="content">
    <flat-card :title="title" :margin="margin">
      <template v-slot:title-controls>
        <bc-copy-btn :text="getCode" :icon="$icons.copy" :labels="{ copy: getLang.copy }" color="secondary" variant="ghost" size="xs" />
      </template>
      <bc-card elevation="none">
        <bc-card-text><pre :class="[whiteSpaceBreakSpaces ? ['white-space-break-spaces', 'word-break-all'] : ['overflow-auto']]"><code :key="key" v-html="content" :class="codeCssClasses" /></pre></bc-card-text>
      </bc-card>
    </flat-card>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

import hljs from '../../helpers/highlight.js'

export default {
  name: 'SyntaxHighlight',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      key: 0,
      content: null,
      baseCss: 'syntax-highlight',
    }
  },
  computed: {
    componentCssClasses () {
      return [this.baseCss]
    },
    codeCssClasses () {
      return [
        'code',
        `text-${this.size}`,
        `language-${this.language}`
      ]
    }
  },
  props: {
    language: {
      type: String,
      required: true
    },
    url: {
      type: String
    },
    data: {
      type: [Object, String]
    },
    size: {
      type: String,
      default: 'sm'
    },
    whiteSpaceBreakSpaces: {
      type: Boolean,
      default: false
    },
    title: {
      type: String
    },
    margin: {
      type: Array,
      default () {
        return ['mb-4']
      }
    },
    highlightPlainText: {
      type: Boolean
    }
  },
  watch: {
    data () {
      if (this.data) {
        this.highlight()
      }
    }
  },
  mounted () {
    this.highlight()
  },
  methods: {
    highlight () {
      const language = {
        language: this.language
      }
      const highlight = hljs.highlight
      if (this.data) {
        return this.content = this.highlightPlainText ? highlight(this.data, language).value : highlight(JSON.stringify(this.data, null, 2), language).value
      }
      this.$http(`${this.url}?${this.rnd()}`).then(response => {
        this.content = highlight(response.data, language).value
      })
    },
    // the copy button's text: the highlighted code as plain text
    getCode () {
      return this.$el.querySelector('.code').textContent
    }
  }
}
</script>
<style>
/* long lines scroll inside the code block: without this, a flex or grid parent (e.g. a bc-grid-col, min-width: auto)
   would grow to the longest line, widening the page instead */
.syntax-highlight
{
  contain: inline-size;
}
</style>
