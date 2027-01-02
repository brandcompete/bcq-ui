// highlight.js for the docs site's <bc-code-block>s: the core + the languages the pages use (the full 'highlight.js'
// bundles ~190 languages); the colors are the component's own
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import css from 'highlight.js/lib/languages/css'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import xml from 'highlight.js/lib/languages/xml'

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('css', css)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('xml', xml)

// <bc-code-block>'s highlighter; without a language or with an unknown one (text) the code stays plain
export const highlight = (code, language) => hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : null
