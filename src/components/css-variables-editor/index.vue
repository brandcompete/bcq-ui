<template>
  <bc-container :class="[baseCss]" v-if="variables">
    <bc-card>
      <bc-card-title :padding="['p-1', 'pb-0']" :truncate="false" font-size="lg">
        <bc-container :class="['']">
          <bc-toolbar color="transparent" :class="['mb-1']">
            <bc-toolbar-title>{{ getLang.cssVariablesEditor }}</bc-toolbar-title>
            <bc-toolbar-actions>
              <bc-btn color="discovery" variant="ghost" @click="openFile()" :icon-left="$icons.openFile" roundness="sm" size="xs" uppercase :class="['css-variables-editor-action']">{{ getLang.cssVariablesEditorOpen }}</bc-btn>
              <bc-btn color="discovery" variant="ghost" @click="downloadCssVariables()" :icon-left="$icons.download" roundness="sm" size="xs" uppercase :class="['css-variables-editor-action', 'ml-2']">{{ getLang.download }}</bc-btn>
            </bc-toolbar-actions>
          </bc-toolbar>
        </bc-container>
      </bc-card-title>
      <bc-card-text>
        <bc-alert visible color="discovery" variant="solid" :icon="$icons.info" :dismissible="false" :class="['mb-2']">
          {{ getLang.cssVariablesEditorInfo }}
          <router-link to="/api/theme-builder/" :class="['font-semibold', 'underline']">{{ getLang.cssVariablesEditorThemeBuilder }}</router-link>.
          <template v-if="fileName !== defaultFileName">{{ getLang.cssVariablesEditorEditing }} <b>{{ fileName }}</b>.</template>
        </bc-alert>
        <!-- "open": the user's own variables.css, edited instead of the site's -->
        <input ref="file" type="file" accept=".css,text/css" :class="['hidden']" @change="onFileChosen" />
        <bc-collapsible :multiple="multiple" header-font-weight="normal">
          <bc-collapsible-item v-for="block in shownBlocks" :icon="$icons.cssVariable" :label="block.comment" v-model:expanded="block.expanded">
            <bc-grid-col :span="12" v-for="variable in block.shown" :class="['p-2']">
              <bc-grid>
                <bc-grid-col :span="6" :class="['text-right', 'align-content-center', 'pr-1']">{{ variable.name }}:</bc-grid-col>
                <bc-grid-col :span="6" :class="['pl-2']">
                  <bc-color-picker v-if="['rgb', 'rgba'].includes(variable.type)" v-model:value="variable.value" />
                  <bc-text-field v-else-if="['transition', 'css-filter', 'px', 'border', 'var', 'font-family'].includes(variable.type)" v-model:value="variable.value" :multiline="['font-family'].includes(variable.type)" />
                </bc-grid-col>
              </bc-grid>
            </bc-grid-col>
          </bc-collapsible-item>
        </bc-collapsible>
      </bc-card-text>
      <bc-card-actions :padding="['p-1', 'pb-0']" font-size="lg">
        <bc-container :class="['flex', 'flex-wrap', 'justify-content-end', 'gap-2', 'my-2']">
          <bc-btn color="discovery" variant="ghost" @click="openFile()" :icon-left="$icons.openFile" roundness="sm" size="sm" uppercase :class="['css-variables-editor-action']">{{ getLang.cssVariablesEditorOpen }}</bc-btn>
          <bc-btn color="discovery" variant="ghost" @click="downloadCssVariables()" :icon-left="$icons.download" roundness="sm" size="sm" uppercase :class="['css-variables-editor-action']">{{ getLang.download }}</bc-btn>
        </bc-container>
      </bc-card-actions>
    </bc-card>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// a theme color's variable (--bg-primary-solid, --text-brand-ghost-dark), built-in or custom
const THEME_VARIABLE = /^--(bg|text|outline)-[a-z0-9-]+-(solid|soft|outline|ghost)(-dark)?$/

export default {
  name: 'CssVariablesEditor',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'css-variables-editor',
      variables: null,
      // the file's text: the download changes only the edited values in it, so other rules (the dark theme's), the custom
      // colors' classes and the comments stay as they are
      source: '',
      fileName: ''
    }
  },
  computed: {
    defaultFileName () {
      return this.url.replace('/code/', '')
    },
    // blocks with nothing but theme colors are hidden; the blocks themselves (not copies), so v-model:expanded opens them
    shownBlocks () {
      return (this.variables || []).filter(block => block.shown.length)
    }
  },
  props: {
    url: {
      type: String,
      default: '/code/variables.css'
    },
    multiple: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    this.getVariablesCss()
  },
  methods: {
    getVariablesCss () {
      this.$http({
        url: this.url
      }).then(response => {
        this.load(response.data, this.defaultFileName)
      })
    },
    load (text, fileName) {
      this.source = text
      this.fileName = fileName
      this.variables = this.parseCssVariables(text).root || []
      // the values as read, to write back only what was edited
      this.variables.forEach(block => {
        // the theme colors' variables are left to the theme builder (it keeps a color's variables in step and checks
        // their contrast)
        block.shown = block.variables.filter(variable => !THEME_VARIABLE.test(variable.name))
        block.variables.forEach(variable => {
          variable.original = variable.value
        })
      })
    },
    openFile () {
      this.$refs.file.value = ''
      this.$refs.file.click()
    },
    onFileChosen ($event) {
      const file = $event.target.files[0]
      if (file) {
        file.text().then(text => this.load(text, file.name))
      }
    },
    detectType (value) {
      const v = value.trim()
      const fn = v.match(/^([a-z-]+)\(/i)?.[1]?.toLowerCase()

      if (/^var\(/i.test(v)) return 'var'
      if (fn === 'rgb' || fn === 'rgba') return fn
      if (fn === 'hsl' || fn === 'hsla') return fn
      if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) return 'hex'
      if (['blur', 'brightness', 'contrast', 'drop-shadow', 'grayscale', 'hue-rotate', 'invert', 'opacity', 'saturate', 'sepia'].includes(fn)) return 'css-filter'
      if (/cubic-bezier\(|\b(ease|ease-in|ease-out|ease-in-out|linear|steps)\b/.test(v)) return 'transition'
      if (/^(none|hidden|dotted|dashed|solid|double|groove|ridge|inset|outset)\s/.test(v)) return 'border'
      if (v.includes(',') && /(serif|sans-serif|monospace|system-ui|cursive|fantasy|")/.test(v)) return 'font-family'

      const unit = v.match(/^-?(\d+\.?\d*|\.\d+)(px|%|rem|em|vh|vw|vmin|vmax|ms|s|deg|fr|ch|dvh|dvw)?$/i)
      if (unit) return unit[2] ? unit[2].toLowerCase() : 'number'

      return 'string'
    },
    parseCssVariables (css) {
      const result = {}
      // comments may contain braces (e.g. "bg-{color}"): swap them for placeholders before splitting into rules
      const comments = []
      const source = css.replace(/\/\*([\s\S]*?)\*\//g, (_, text) => `/*${comments.push(text) - 1}*/`)
      const ruleRegex = /([^{}]+)\{([^}]*)\}/g
      let rule

      while ((rule = ruleRegex.exec(source)) !== null) {
        const key = rule[1].replace(/\/\*\d+\*\//g, '').trim().replace(/^:+/, '')
        const blocks = []
        let current = null

        const startBlock = (comment = null) => {
          current = { comment, expanded: false, variables: [] }
          blocks.push(current)
        }

        // comments, declarations and empty lines, in order
        const tokenRegex = /\/\*(\d+)\*\/|(--(?:\\.|[^:\s;])+)\s*:\s*([^;]*);|(\n[ \t]*\n)/g
        let token

        while ((token = tokenRegex.exec(rule[2])) !== null) {
          const [, comment, name, value, emptyLine] = token

          if (comment !== undefined) {
            startBlock(comments[comment].replace(/\s+/g, ' ').trim())
          } else if (emptyLine !== undefined) {
            current = null
          } else {
            if (!current) startBlock()
            const cleanValue = value.replace(/\s+/g, ' ').trim()
            current.variables.push({ name, value: cleanValue, type: this.detectType(cleanValue) })
          }
        }
        // drop blocks without variables (e.g. a "@todo" comment)
        result[key] = [...(result[key] || []), ...blocks.filter(b => b.variables.length)]
      }

      return result
    },
    // the file with the edited values in its first :root rule (the one the editor shows); everything else as it was
    exportCssVariables () {
      const changed = {}
      this.variables.forEach(block => block.variables.forEach(variable => {
        if (String(variable.value).trim() !== variable.original) {
          changed[variable.name] = String(variable.value).trim()
        }
      }))
      // comments may contain braces ("bg-{color}"): found with them blanked out, same length, so the indexes match
      const masked = this.source.replace(/\/\*[\s\S]*?\*\//g, comment => ' '.repeat(comment.length))
      const rule = masked.match(/:root\s*\{[^}]*\}/)
      if (!rule) {
        return this.source
      }
      const text = this.source.slice(rule.index, rule.index + rule[0].length)
      const edited = text.replace(/^(\s*)(--(?:\\.|[^:\s;])+)(\s*:\s*)[^;]*;/mg, (line, space, name, colon) => {
        return name in changed ? `${space}${name}${colon}${changed[name]};` : line
      })
      return this.source.slice(0, rule.index) + edited + this.source.slice(rule.index + rule[0].length)
    },
    downloadCssVariables (fileName = this.fileName) {
      const url = URL.createObjectURL(new Blob([this.exportCssVariables()], { type: 'text/css' }))
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    }
  }
}
</script>
<style>
/* open and download: the same width */
.css-variables-editor .css-variables-editor-action
{
  min-width: 9rem;
}
</style>
