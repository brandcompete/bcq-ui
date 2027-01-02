<template>
  <bc-code-block v-if="content" :class="componentCssClasses" :code="content" :font-size="size" :highlighter="highlight" :labels="{ copy: getLang.copy }" :language="language" line-numbers :title="title" />
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

import { highlight } from '../../helpers/highlight.js'

// the site's code samples: <bc-code-block> with the site's highlighter, the code from a file (url) or data
export default {
  name: 'SyntaxHighlight',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'syntax-highlight',
      // the file's text
      loaded: null
    }
  },
  computed: {
    componentCssClasses () {
      return [this.baseCss, this.margin]
    },
    content () {
      if (this.data) {
        return typeof this.data === 'string' ? this.data : JSON.stringify(this.data, null, 2)
      }
      return this.loaded
    }
  },
  props: {
    data: {
      type: [Object, String]
    },
    language: {
      type: String,
      required: true
    },
    margin: {
      type: Array,
      default () {
        return ['mb-4']
      }
    },
    size: {
      type: String,
      default: 'sm'
    },
    title: {
      type: String
    },
    url: {
      type: String
    }
  },
  mounted () {
    this.load()
  },
  methods: {
    highlight,
    load () {
      if (this.data || !this.url) {
        return
      }
      // as text: axios would parse a JSON file
      this.$http({ url: `${this.url}?${this.rnd()}`, responseType: 'text', transformResponse: text => text }).then(response => {
        this.loaded = response.data
      })
    }
  }
}
</script>
