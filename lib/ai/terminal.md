# Terminal (`bc-terminal`)

Docs: https://bcq-ui.brandcompete.com/ui/terminal/

The `terminal` [component](https://bcq-ui.brandcompete.com/ui/) shows shell commands and their output in a terminal window, for install instructions, tutorials and landing pages. Commands follow a `prompt` that can't be selected, and the copy button copies only the commands. Output, comments, successes, warnings and errors get their own colors. With `typing`, the lines play back once the terminal scrolls into view: commands are typed character by character, and nothing around the terminal moves while they appear. The terminal is dark in both themes; its colors are CSS variables.

## `<bc-terminal>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `copied-icon` | String |  | 'check' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) for two seconds after copying |
| `copied-label` | String |  | 'Copied' | Copy button `title` and `aria-label` after copying |
| `copy-icon` | String |  | 'content-copy' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `copy-label` | String |  | 'Copy commands' | Copy button `title` and `aria-label` |
| `copyable` | Boolean |  | true | Shows a copy button in the top right corner, which copies the commands only, one per line, without prompts |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | undefined | Screen `height`, e.g. `'200px'`; longer content scrolls, following the typed lines. Without it, the terminal is as tall as its lines |
| `icon-provider` | String |  | 'mdi' | Copy button [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `idle-prompt` | Boolean |  | false | Shows an empty prompt with a blinking cursor after the lines (after the typing animation, with `typing`) |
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
| `copy` | String | Emitted after the copy button copied the commands, with the copied text |
| `typing-end` | null | Emitted when the typing animation has shown every line |
| `default` | Default | Default JavaScript events |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `restart()` | - | Plays the typing animation again from the first line (only with `typing`). Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.terminal.restart()` |
| `copy()` | Promise | Copies the commands to the clipboard, like the copy button; resolves to `true`, or `false` when the browser refuses (e.g. no clipboard access outside https) |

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
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      copied: null,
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
