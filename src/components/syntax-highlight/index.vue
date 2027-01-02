<template>
  <!-- a component: the code as it is written (Options API) and converted, one choice for every sample of the site -->
  <bc-tabs v-if="content && composition" :default-tab="apis.indexOf(api)" size="sm" swipeable :class="componentCssClasses" @update:default-tab="setApi(apis[$event])">
    <bc-tabs-panel v-for="item in apis" :key="item" :label="getLang.codeApis[item]" :icon="$icons.codeApis[item]" :class="['pt-2']">
      <bc-code-block v-bind="codeBlockProps" :code="item === 'composition' ? composition : content" />
    </bc-tabs-panel>
  </bc-tabs>
  <bc-code-block v-else-if="content" v-bind="codeBlockProps" :code="content" :class="componentCssClasses" />
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

import { highlight } from '../../helpers/highlight.js'
import { CODE_APIS, CodeApiStore } from '../../stores/code-api.js'

// the site's code samples: <bc-code-block> with the site's highlighter, the code from a file (url) or data.
// files with a component get tabs: Options API and Composition API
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
      apis: CODE_APIS,
      // the file's text
      loaded: null,
      // the file's code with the Composition API; null without a component to convert
      composition: null
    }
  },
  computed: {
    api () {
      return CodeApiStore().api
    },
    codeBlockProps () {
      return {
        fontSize: this.size,
        highlighter: this.highlight,
        labels: { copy: this.getLang.copy },
        language: this.language,
        lineNumbers: true,
        title: this.title
      }
    },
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
    setApi (api) {
      CodeApiStore().setApi(api, this.$el)
    },
    load () {
      if (this.data || !this.url) {
        return
      }
      // as text: axios would parse a JSON file
      this.$http({ url: `${this.url}?${this.rnd()}`, responseType: 'text', transformResponse: text => text }).then(response => {
        const code = response.data
        const store = CodeApiStore()
        if (!store.isConvertible(code)) {
          this.loaded = code
          return
        }
        // the tabs only show for what really converts; shown in one go, so the code doesn't change under the reader
        store.convert(code).then(converted => {
          this.composition = converted
          this.loaded = code
        })
      })
    }
  }
}
</script>
<style>
/* at once: an animated height of the samples above would move the clicked tabs */
.syntax-highlight .bc-carousel.bc-carousel-auto-height .bc-carousel-viewport
{
  transition: none;
}
</style>
