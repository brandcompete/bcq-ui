<template>
  <bc-terminal
    ref="terminal"
    interactive
    title="bcq-shell"
    height="280px"
    :lines="lines"
    :commands="commands"
    @command="onCommand" />
  <bc-btn icon-left="console" variant="outline" block @click="$refs.terminal.run('help')">run('help')</bc-btn>
  <bc-btn icon-left="console" variant="outline" block @click="printLine">print(line)</bc-btn>
  <bc-btn icon-left="console" variant="outline" block @click="$refs.terminal.clear()">clear()</bc-btn>
</template>
<script>
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

export default {
  data () {
    return {
      lines: [
        { type: 'comment', text: '# an interactive terminal: try help, echo hi, sum 1 2 3, install, deploy, ask anything' },
        { type: 'comment', text: '# ↑/↓ history, Tab completes names, Ctrl+L clears, Ctrl+C drops the line' }
      ],
      // a command is a function (args, context) or { handler, description, hidden };
      // it returns a string, a line object, an array of them or a Promise of it
      commands: {
        echo: {
          description: 'prints its arguments',
          handler: args => args.join(' ')
        },
        date: {
          description: 'prints the date and time',
          handler: () => new Date().toString()
        },
        sum: {
          description: 'adds numbers, e.g. sum 1 2 3',
          handler: args => {
            const numbers = args.map(Number)
            if (!numbers.length || numbers.some(Number.isNaN)) {
              return { type: 'error', text: 'usage: sum <number> <number> ...' }
            }
            return String(numbers.reduce((total, number) => total + number, 0))
          }
        },
        install: {
          description: 'pretends to install a package (a Promise)',
          handler: args => {
            const name = args[0] || '@martin.ivanov.brandcompete/bcq-ui'
            return sleep(1200).then(() => [
              'added 1 package in 1.2s',
              { type: 'success', text: `✔ ${name} installed` }
            ])
          }
        },
        deploy: {
          description: 'fails after a moment (a rejected Promise)',
          handler: () => sleep(800).then(() => {
            throw new Error('deploy failed: no production credentials')
          })
        },
        // left out of help and Tab completion
        coffee: {
          hidden: true,
          handler: () => ({ type: 'warning', text: '418: I\'m a teapot' })
        }
      }
    }
  },
  methods: {
    // "ask" is taken over in the event: the terminal neither runs it nor prints "command not found"
    onCommand ($event) {
      if ($event.name === 'ask') {
        $event.preventDefault()
        setTimeout(() => {
          $event.print($event.args.length ? 'Answered by the app: 42' : { type: 'comment', text: '# ask <question>' })
        }, 500)
      }
    },
    printLine () {
      this.$refs.terminal.print({ type: 'success', text: `printed by the app at ${new Date().toLocaleTimeString()}` })
    }
  }
}
</script>
