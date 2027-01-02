# Code Block (`bc-code-block`)

Docs: https://bcq-ui.brandcompete.com/ui/code-block/

The `code-block` [UI component](https://bcq-ui.brandcompete.com/ui/) shows source code with a copy button, line numbers, highlighted lines, a title and its language; long lines scroll or wrap. The colors come from a highlighter you pass as a function, e.g. `highlight.js`, `Shiki` or `Prism`, so the library brings none of its own and your app loads only the languages it needs. Its light and dark colors fit highlight.js and Prism. Without a highlighter the code is plain and readable. Its HTML goes into the page as it is, so the highlighter has to escape the code, as these three do.

## `<bc-code-block>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `code` | String |  | '' | The source code |
| `copyable` | Boolean |  | true | Shows a copy button, in the header or over the top right corner |
| `elevation` | String |  | 'none' | One of the [elevation](https://bcq-ui.brandcompete.com/content/elevation/) classes |
| `font-size` | String |  | 'sm' | One of the font size [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `highlighter` | Function |  | undefined | `(code, language) => html`, or a Promise of it, e.g. `(code, language) => hljs.highlight(code, { language }).value`. It has to escape the code, its HTML isn't checked. Light and dark colors for `highlight.js` and `Prism` are included, and Shiki's two themes follow the app's with `defaultColor: false`. Set it once for the app with the [global defaults](https://bcq-ui.brandcompete.com/api/global-defaults/) |
| `highlight-lines` | Array \| Number \| String |  | undefined | The lines to mark, as they are numbered: `3`, `'2,5-7'` or `[2, '5-7']` |
| `labels` | Object |  | {} | Texts merged over `{ code: 'Code', copy: 'Copy', copied: 'Copied', failed: 'Copy failed' }`; `code` names a block without a title for screen readers |
| `language` | String |  | undefined | The language, as the highlighter calls it |
| `line-numbers` | Boolean |  | false | Numbers the lines; the numbers aren't selected or copied with the code |
| `max-height` | String |  | undefined | A CSS height from which on the code scrolls, e.g. `'20rem'` |
| `roundness` | String |  | 'md' | One of the `border-radius` [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-language` | Boolean |  | false | Shows the `language` in the header |
| `start-line` | Number |  | 1 | The number of the first line, for an excerpt |
| `title` | String |  | undefined | A title, e.g. the file name |
| `wrap` | Boolean |  | false | Breaks long lines instead of scrolling them |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `copy` | String | The code was copied with the button |
| `default` | Default | Default JavaScript events |
| `highlight-error` | Error | The highlighter failed, e.g. for a language it doesn't know; the code is shown without colors |

### Slots

| Slot | Description |
| --- | --- |
| `actions` | More controls next to the copy button |
| `header` | In place of the title and language |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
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
```
