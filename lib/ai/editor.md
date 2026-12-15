# Rich Text Editor (WYSIWYG) (`bc-editor`)

Docs: https://bcq-ui.brandcompete.com/forms/editor/

The `editor` [form component](https://bcq-ui.brandcompete.com/forms/) is a rich text (WYSIWYG) editor without dependencies. Its toolbar, built from [button groups](https://bcq-ui.brandcompete.com/ui/btn-group/), [dropdowns](https://bcq-ui.brandcompete.com/forms/dropdown/) and [color pickers](https://bcq-ui.brandcompete.com/ui/color-picker/), covers text styles, fonts and sizes, colors, alignments, lists, links and images, with keyboard shortcuts, and takes your own tools. The value is sanitized HTML, pasted content included. Images come from the computer (your app uploads them), a library on your server or an address, and an optional code view edits the HTML directly. Every text, tool names included, can be translated through `labels`.

## `<bc-editor>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String |  | '' | The text as HTML, sanitized: only the tags, attributes and inline styles the tools make are kept (no scripts, event handlers or `javascript:` links); an empty text is `''` |
| `v-model:mode` | String |  | 'visual' | `'visual'` or `'code'` (the HTML as text, with `code-view`) |
| `code-view` | Boolean |  | false | Small tabs under the text switch between the visual editor and its HTML, indented by its block structure (lists, quotes) for reading; the value itself stays compact |
| `color` | String |  | 'secondary' | One of the UI colors, for the toolbar buttons |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `v-model:fullscreen` | Boolean |  | false | Fills the window with the editor (also the `fullscreen` tool, ⌘⇧F / Ctrl+Shift+F); Escape leaves it, the page under it doesn't scroll |
| `characters` | Array |  | undefined | The special characters dialog's groups, `[{ label: 'Currency', items: ['€', '£'] }]`. By default punctuation, currency, math, arrows, Greek and symbols |
| `fonts` | Array |  | undefined | The font dropdown's fonts, `[{ value: 'Georgia, serif', label: 'Georgia' }]`, each shown in its own font; `value: ''` is the editor's own font. By default fonts found on every system |
| `height` | String |  | undefined | A fixed height of the text area, e.g. `'400px'`; otherwise it grows from `min-height` to `max-height` |
| `hint` | String |  | undefined | Text under the editor, also its description for screen readers |
| `icon-provider` | String |  | 'mdi' | The icon font |
| `inert` | Boolean |  | false | Sets the component to inert |
| `label` | String |  | undefined | The editor's label, also the text area's name for screen readers |
| `labels` | Object |  | {} | Every text of the editor, merged over the English defaults, so a partial object works: `tools` names the tools by tool name (buttons, their hints with the shortcut added, dropdowns; `{ bold: 'Fett', 'line-height': 'Zeilenabstand' }`), `cases` the letter case items (`upper`, `lower`, `title`, `sentence`), the other keys the dialogs, code view and screen reader texts (`toolbar`, `area`, `alignment`, `modes`, `visual`, `code`, `cancel`, `link*`, `image*`, `charactersTitle`, `noBreakSpace`, `more`). A `label` on a toolbar item wins over `tools`; dropdown items (styles, fonts, sizes, line heights) and the special character groups are translated through their own props |
| `load-images` | Function |  | undefined | Shows a library tab in the image dialog: a function returning (a Promise of) `[{ src, thumbnail, name }]`, called each time the dialog opens |
| `max-height` | String |  | '600px' | The text area's maximum height; it scrolls beyond |
| `max-image-size` | Number |  | undefined | The largest image file (bytes) the image dialog accepts from the computer |
| `min-height` | String |  | '200px' | The text area's minimum height |
| `name` | String |  | undefined | Adds a hidden input with the HTML, for forms |
| `placeholder` | String |  | undefined | Shown while the text is empty |
| `readonly` | Boolean |  | false | The text can be read and selected, but not changed |
| `resizable` | Boolean |  | true | The text area's height can be dragged at its bottom right corner, between `min-height` and `max-height`; the visual and HTML views keep the same height |
| `roundness` | String |  | 'md' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `selected-variant` | String |  | 'soft' | The variant of pressed toolbar buttons (bold on, the current alignment, ...) |
| `size` | String |  | 'sm' | The toolbar buttons' size |
| `sizes` | Array |  | undefined | The font size dropdown's sizes, `[{ value: '18px', label: '18' }]`, written as `font-size` styles; `value: ''` removes the size (the text style's own). By default Default and 12 to 48 pixels |
| `spellcheck` | Boolean |  | true | The browser's spell checking |
| `styles` | Array |  | undefined | The text style dropdown's styles, `[{ value: 'h2', label: 'Heading' }]` (block tags); by default Normal, Heading 1-6, Quote and Code |
| `swatches` | Array |  | ['#000000', '#5f6368', '#d32f2f', '#f57c00', '#fbc02d', '#388e3c', '#1976d2', '#7b1fa2', '#ffffff', '#ffcdd2', '#ffe0b2', '#fff176', '#c8e6c9', '#bbdefb', '#e1bee7'] | The colors offered by the text and highlight color pickers |
| `line-heights` | Array |  | undefined | The line height dropdown's values, `[{ value: '1.5', label: '1.5' }]`, set on the selected paragraphs; `value: ''` removes it. By default Default, 1, 1.15, 1.5, 2 and 2.5 |
| `toolbar-overflow` | String |  | 'more' | `'more'`: tool groups that don't fit in `toolbar-rows` rows go behind a more button, opening a row of their own; `'wrap'`: the toolbar wraps onto as many rows as needed |
| `toolbar-rows` | Number |  | 2 | Rows the toolbar fills before the more button (`toolbar-overflow="more"`) |
| `toolbars` | Array |  | [ { items: ['undo', 'redo', 'print', 'zoom', 'fullscreen'] }, { items: ['cut', 'copy', 'paste', 'paste-text'] }, { items: ['bold', 'italic', 'underline', 'strike', 'superscript', 'subscript', 'code'] }, { items: ['color', 'highlight'] }, { items: ['align-left', 'align-center', 'align-right', 'align-justify'] }, { items: ['style', 'font', 'size'] }, { items: ['line-height', 'case'] }, { items: ['bullet-list', 'ordered-list', 'outdent', 'indent'] }, { items: ['link', 'image', 'characters', 'horizontal-line', 'clear'] } ] | The toolbar groups, `[{ items: ['bold', 'italic'] }]`. An item is a built-in tool's name (`undo`, `redo`, `print`, `zoom`, `fullscreen`, `cut`, `copy`, `paste`, `paste-text` (without formatting), `style`, `font`, `size`, `line-height`, `case` (letter case), `bold`, `italic`, `underline`, `strike`, `superscript`, `subscript`, `code` (inline), `color`, `highlight`, `align-left`, `align-center`, `align-right`, `align-justify`, `bullet-list`, `ordered-list`, `outdent`, `indent`, `link`, `image`, `characters` (special characters), `horizontal-line`, `clear`) or an object overriding its `label`, `icon` or `shortcut` (`'mod+b'`: ⌘ on macOS, Ctrl elsewhere). A user-defined tool is `{ name, icon, label, shortcut, action: editor => ... }`; without `action` it only emits `tool`. By default every built-in tool |
| `variant` | String |  | 'ghost' | One of the UI color variants, for the toolbar buttons |
| `zoom-levels` | Array |  | [50, 75, 90, 100, 125, 150, 200] | The zoom dropdown's levels in percent; zoom only changes the view |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | Emitted on updating the `v-model:value`, on every change |
| `update:fullscreen` | Boolean | Emitted on updating the `v-model:fullscreen` |
| `update:mode` | String | Emitted on updating the `v-model:mode` |
| `change` | String | Emitted when the focus leaves the editor with a changed text |
| `focus` | FocusEvent | Emitted when the text area gets the focus |
| `blur` | FocusEvent | Emitted when the text area loses the focus |
| `selection-change` | Object | Emitted when the formats at the selection change: `{ bold, italic, underline, strike, 'bullet-list', 'ordered-list', link, align, style, font, size, 'line-height', superscript, subscript, code }` |
| `paste` | Object | Emitted on pasting (keys, menu or the paste button; `$event` is `null` for the button), with `{ html, text, $event, preventDefault }`: calling `preventDefault()` keeps the editor from inserting it (e.g. to insert it differently); otherwise it is sanitized and inserted |
| `upload-image` | Object | Emitted when an image file is chosen from the computer in the image dialog, with `{ file, alt, insert }`: upload the file and call `insert(url)` to put it where the selection was |
| `tool` | Object | Emitted when a user-defined tool runs, with `{ name, tool }` |

### Slots

| Slot | Description |
| --- | --- |
| `footer` | Content at the start of the editor's footer (e.g. a character count), next to the code view tabs |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | - | Focuses the text, at the last selection. Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.editor.focus()` |
| `blur()` | - | Takes the focus out of the editor |
| `exec(command, value)` | Boolean | Runs an `execCommand` on the last selection, e.g. `exec('bold')`, `exec('foreColor', '#d32f2f')` |
| `runTool(name)` | - | Runs a tool of the toolbar by name, as clicking it does |
| `insertHTML(html)` | Boolean | Inserts HTML at the selection, sanitized |
| `insertText(text)` | Boolean | Inserts plain text at the selection |
| `applyLineHeight(value)` | - | Sets the line height of the selected paragraphs (`''` removes it) |
| `changeLetterCase(kind)` | - | Changes the selected text to `'upper'`, `'lower'`, `'title'` or `'sentence'` case (the text itself, undoable) |
| `insertImage(src, alt)` | - | Inserts an image at the selection |
| `getHTML()` | String | The text as sanitized HTML |
| `getText()` | String | The text without formatting |
| `undo()` | Boolean | Undoes the last change |
| `redo()` | Boolean | Redoes the last undone change |
| `clear()` | - | Empties the text |
| `print()` | - | Prints the text alone |
| `pasteFromClipboard(plain)` | Promise | Pastes the clipboard at the selection, as the paste buttons do (`plain: true` pastes the text alone, without formatting): read through the Clipboard API (the browser may ask for permission), resolving to `false` when it can't |
| `setFullscreen(value)` | - | Enters or leaves full screen |
| `toggleInlineCode()` | - | Wraps the selected text in `<code>`, or unwraps the inline code at the selection |
| `setMode(mode)` | - | Switches between `'visual'` and `'code'` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-editor
      v-model:value="html"
      label="Message"
      placeholder="Write something…"
      code-view
      :toolbars="toolbars"
      @upload-image="onUploadImage" />
    <p :class="['mt-4', 'mb-1', 'font-semibold']">HTML</p>
    <pre :class="['text-xs', 'p-2', 'border-round-md']" style="white-space: pre-wrap; background: rgba(127, 127, 127, 0.12)">{{ html }}</pre>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      html: '<p>Hello <b>world</b>! Select some text and try the toolbar.</p>',
      toolbars: [
        { items: ['undo', 'redo'] },
        { items: ['style'] },
        { items: ['bold', 'italic', 'underline'] },
        { items: ['color', 'highlight'] },
        { items: ['bullet-list', 'ordered-list'] },
        { items: ['link', 'image'] },
        // an own tool: a name, an icon, a label and what it does
        { items: [{ name: 'date', icon: 'calendar-today', label: 'Insert the date', action: editor => editor.insertText(new Date().toLocaleDateString()) }] }
      ]
    }
  },
  methods: {
    // an image from the computer: upload it to your server and insert its URL; here it is read as a data URL
    onUploadImage ({ file, insert }) {
      const reader = new FileReader()
      reader.onload = () => insert(reader.result)
      reader.readAsDataURL(file)
    }
  }
}
</script>
```
