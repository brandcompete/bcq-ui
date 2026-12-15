# Terminal (`bc-terminal`)

Docs: https://bcq-ui.brandcompete.com/ui/terminal/

The `terminal` [component](https://bcq-ui.brandcompete.com/ui/) shows shell commands and their output in a terminal window, for install instructions, tutorials and landing pages. Commands follow a `prompt` that can't be selected, and the copy button copies only the commands. Output, comments, successes, warnings and errors get their own colors. With `typing`, the lines play back once the terminal scrolls into view: commands are typed character by character, and nothing around the terminal moves while they appear. With `interactive`, it also takes commands of your own, with history, Tab completion and the built-in `help` and `clear`. The terminal is dark in both themes.

## `<bc-terminal>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `commands` | Object |  | {} | Interactive mode: the commands, by name. A command is a function `(args, context)` or `{ handler, description, hidden }`; `args` are the typed words after the name (quotes keep spaces), `context` is `{ name, args, input, print, clear }`. It returns what to print (a string, a line object or an array of them; strings are output here) or a Promise of it, during which a cursor replaces the input; a thrown error or rejection prints its message as an error line. Commands replace the built-in `help` and `clear` of the same name; `hidden` ones are left out of `help` and Tab completion |
| `copied-icon` | String |  | 'check' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) for two seconds after copying |
| `copied-label` | String |  | 'Copied' | Copy button `title` and `aria-label` after copying |
| `copy-icon` | String |  | 'content-copy' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `copy-label` | String |  | 'Copy commands' | Copy button `title` and `aria-label` |
| `copyable` | Boolean |  | true | Shows a copy button in the top right corner, which copies the commands only, one per line, without prompts |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | undefined | Screen `height`, e.g. `'200px'`; longer content scrolls, following the typed lines. Without it, the terminal is as tall as its lines |
| `icon-provider` | String |  | 'mdi' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `idle-prompt` | Boolean |  | false | Shows an empty prompt with a blinking cursor after the lines (after the typing animation, with `typing`) |
| `interactive` | Boolean |  | false | Adds an input line after the lines: Enter runs the command, the up and down arrows go through the history, Tab completes a command's name, Ctrl+L clears the screen and Ctrl+C drops the line. A click on the screen focuses the input. The output is a `role="log"` live region, so screen readers read new lines. Not a terminal emulator: no ANSI codes or cursor control |
| `labels` | Object |  | {} | Texts of the interactive mode, merged over `{ input: 'Command', output: 'Terminal output', notFound: 'command not found: {name}', help: 'Available commands:', helpDescription: 'lists the commands', clearDescription: 'clears the screen' }`: `input` and `output` name the input and the output for screen readers, `notFound` is printed for unknown commands (`{name}` is replaced), the others are the `help` output |
| `line-delay` | Number |  | 400 | Typing animation: pause before each line, in milliseconds |
| `lines` | Array |  | [] | The lines: a string is a command, an object `{ type, text, prompt }` sets the line type (`'command'`, `'output'`, the default for objects, `'comment'`, `'success'`, `'warning'` or `'error'`), its text (may contain line breaks) and a command's own prompt (check the code samples) |
| `prompt` | String |  | '$' | Prompt shown before commands, e.g. `'>'`, `'PS C:\app>'` or `'user@host:~$'`. Prompts can't be selected, so selected text contains the commands only |
| `roundness` | String |  | 'md' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `title` | String |  | undefined | Text in the title bar, also the terminal's `aria-label` |
| `title-bar` | Boolean |  | true | Shows the title bar with the `title` |
| `typing` | Boolean |  | false | Plays the lines once the terminal scrolls into view: commands are typed character by character, other lines appear after `line-delay`. The space of the lines is reserved, so nothing around it moves. Users who prefer reduced motion get all lines at once |
| `typing-speed` | Number |  | 40 | Typing animation: milliseconds per typed character |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `command` | Object | Interactive mode: emitted for every command entered, before it runs, with `{ name, args, input, print, clear, preventDefault }`. Calling `preventDefault()` takes the command over: the terminal then neither runs it nor prints "command not found", and the app prints the answer with `print()`, e.g. after asking a server |
| `copy` | String | Emitted after the copy button copied the commands, with the copied text |
| `typing-end` | null | Emitted when the typing animation has shown every line |
| `default` | Default | Default JavaScript events |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `restart()` | - | Plays the typing animation again from the first line (only with `typing`). Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.terminal.restart()` |
| `copy()` | Promise | Copies the commands to the clipboard, like the copy button; resolves to `true`, or `false` when the browser refuses |
| `run(input)` | Promise | Interactive mode: runs a command as if it was typed (shown after the prompt, added to the history); resolves when it is done |
| `print(lines)` | - | Interactive mode: adds lines after the others: a string (output), a line object or an array of them |
| `clear()` | - | Empties the screen, like the `clear` command; the `lines` come back when they change |
| `focus()` | - | Interactive mode: focuses the input |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- a string is a command, an object sets the line type -->
    <bc-terminal title="my-app" :lines="install" idle-prompt :class="['mb-4']" @copy="copied = $event" />
    <p :class="['mb-4', 'opacity-70']">Copied: {{ copied || '-' }}</p>
    <bc-terminal ref="deploy" :lines="deploy" :title-bar="false" height="140px" typing :typing-speed="25" @typing-end="finished++" />
    <bc-btn icon-left="replay" variant="outline" :class="['mt-2']" @click="$refs.deploy.restart()">Play again</bc-btn>
    <span :class="['ml-2', 'opacity-70']">Played {{ finished }} time(s)</span>
    <!-- interactive: type help, echo, sum or install -->
    <bc-terminal interactive title="shell" height="200px" :lines="welcome" :commands="commands" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      copied: null,
      welcome: [
        { type: 'comment', text: '# type help and press Enter' }
      ],
      commands: {
        echo: {
          description: 'prints its arguments',
          handler: args => args.join(' ')
        },
        sum: {
          description: 'adds numbers, e.g. sum 1 2 3',
          handler: args => String(args.map(Number).reduce((total, number) => total + number, 0))
        },
        install: {
          description: 'pretends to install a package',
          handler: args => new Promise(resolve => {
            setTimeout(() => {
              resolve({ type: 'success', text: `✔ ${args[0] || 'bcq-ui'} installed` })
            }, 1000)
          })
        }
      },
      finished: 0,
      install: [
        { type: 'comment', text: '# create a project with Becquerel UI' },
        'npm create becquerel@latest my-app',
        { type: 'success', text: '✔ Project created in ./my-app' },
        'cd my-app && npm install',
        { text: 'added 42 packages in 4s' },
        'npm run dev'
      ],
      deploy: [
        './deploy.sh production',
        { text: 'pulling image app:3.9.1' },
        { type: 'warning', text: 'health check slow on web-2' },
        { type: 'success', text: 'web-1, web-2 and web-3 healthy' },
        { type: 'error', text: 'cdn purge failed, retrying' },
        { type: 'success', text: 'deploy finished' }
      ]
    }
  }
}
</script>
```
