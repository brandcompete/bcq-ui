<template>
  <bc-container :class="[baseCss]">
    <bc-heading font-size="xl" font-weight="normal" :margin="['mb-4']">Installing via Becquerel CLI</bc-heading>
    <p :class="['mb-4', 'text-sm', 'page-description']">The quickest way to start is by using our
      <a :class="['underline']" href="https://www.npmjs.com/package/create-becquerel" target="_blank">interactive cli</a>,
      which scaffolds a Vue 3 + Vite project with Becquerel UI already installed and configured. It asks for the project name, theme (dark/light),
      language (js/ts), and whether to add <code>vue-router</code>, <code>axios</code> + <code>vue-axios</code> and <code>pinia</code>,
      and whether to import only the components you use (a smaller bundle, see below).</p>
    <bc-terminal title="Create a project" :lines="terminals.cli" typing :class="['mb-4']" />
    <bc-terminal title="Options" :lines="terminals.cliOptions" :class="['mb-4']" />
    <bc-heading font-size="xl" font-weight="normal" :margin="['mb-4']">Manual Installation</bc-heading>
    <p :class="['mb-4', 'text-sm']">You can also install Becquerel UI and its dependencies manually.</p>
    <bc-terminal title="Install BCQ, VirtualScroller, Mitt and the MDI Icon Font" :lines="terminals.manual" :class="['mb-4']" />
    <syntax-highlight title="ES6: Add to your main.js" url="/code/bcq-ui-main-js.md" language="javascript" />
    <syntax-highlight title="TypeScript: add to your main.ts instead of main.js" url="/code/bcq-ui-main-ts.md" language="typescript" />
    <syntax-highlight title="TypeScript: create src/bcq-ui-env.d.ts (types this.$emitter)" url="/code/bcq-ui-env-d-ts.md" language="typescript" />
    <syntax-highlight title="TypeScript: create src/vue-virtual-scroller.d.ts (the package ships without types)" url="/code/vue-virtual-scroller-d-ts.md" language="typescript" />
    <syntax-highlight title="Add to your App.vue" url="/code/layout.md" language="xml" />
    <bc-heading font-size="xl" font-weight="normal" :margin="['mb-4', 'mt-4']">Smaller Bundles: Import Only What You Use</bc-heading>
    <p :class="['mb-4', 'text-sm']"><code>app.use(BcqUi)</code> registers every component, so all of them end up in your
      bundle. To ship only the ones your templates use, let <code>unplugin-vue-components</code> import them with the
      resolver that comes with Becquerel UI (the cli does this with <code>--auto-import</code>), or import them by name
      yourself. Nothing else changes: the components, the styles and <code>variables.css</code> work the same.</p>
    <syntax-highlight title="Auto-import: vite.config.js" url="/code/bcq-ui-auto-import.md" language="javascript" />
    <syntax-highlight title="Or import by name, in each component" url="/code/bcq-ui-named-imports.md" language="xml" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'InstallBcq',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'install-bcq',
      terminals: {
        cli: [],
        cliOptions: [],
        manual: []
      }
    }
  },
  mounted () {
    this.loadTerminal('cli', '/code/install-bcq-ui-cli.md')
    this.loadTerminal('cliOptions', '/code/install-bcq-ui-cli-options.md')
    this.loadTerminal('manual', '/code/install-bcq-ui.md')
  },
  methods: {
    // the shell sessions are kept as text: "$ " starts a command, "# " a comment, anything else is output
    loadTerminal (name, url) {
      this.$http(`${url}?${this.rnd()}`).then(response => {
        this.terminals[name] = response.data.split('\n').filter(line => line.trim()).map(line => {
          if (line.startsWith('$ ')) {
            return line.slice(2)
          }
          if (line.startsWith('# ')) {
            return { type: 'comment', text: line }
          }
          if (line.startsWith('✔')) {
            return { type: 'success', text: line }
          }
          return { text: line }
        })
      })
    }
  }
}
</script>
