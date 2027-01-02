<template>
  <bc-container :class="[baseCss]">
    <bc-heading font-size="xl" font-weight="normal" :margin="['mb-4']">Create a Project</bc-heading>
    <p :class="['mb-4', 'text-sm', 'page-description']">Becquerel UI is installed by creating a project with our
      <a :class="['underline']" href="https://www.npmjs.com/package/create-becquerel" target="_blank">interactive cli</a>,
      which scaffolds a Vue 3 + Vite project, or a <router-link :class="['underline']" to="/getting-started/ssr-and-nuxt">Nuxt</router-link> one with server-side rendering, with Becquerel UI already installed and configured. It asks for the project name, theme (dark/light),
      language (js/ts), API style (options/composition), and whether to add <code>vue-router</code>, <code>axios</code> + <code>vue-axios</code> and <code>pinia</code>,
      and whether to import only the components you use (the default, for a smaller bundle).</p>
    <bc-terminal title="Create a project" :lines="terminals.cli" typing :class="['mb-4']" />
    <bc-terminal title="Full demo of the CLI" :lines="terminals.cliSession" :line-delay="250" height="22rem" typing :class="['mb-4']" />
    <bc-terminal title="Options" :lines="terminals.cliOptions" :class="['mb-4']" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { toTerminalLines } from '../../helpers/terminal-lines.js'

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
        cliSession: [],
        cliOptions: []
      }
    }
  },
  mounted () {
    this.loadTerminal('cli', '/code/install-bcq-ui-cli.md')
    this.loadTerminal('cliSession', '/code/install-bcq-ui-cli-session.md')
    this.loadTerminal('cliOptions', '/code/install-bcq-ui-cli-options.md')
  },
  methods: {
    loadTerminal (name, url) {
      this.$http(`${url}?${this.rnd()}`).then(response => {
        this.terminals[name] = toTerminalLines(response.data)
      })
    }
  }
}
</script>
