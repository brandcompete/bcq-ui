// highlight.js for the docs site: the core + the languages the pages use (the full 'highlight.js' bundles ~190
// languages); the colors come from the theme stylesheet App.vue loads (light or dark, following the site theme)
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

export default hljs

// the fenced code blocks of rendered markdown (```bash -> <pre><code class="language-bash">) highlighted; blocks without
// a language or with an unknown one stay as they are
export function highlightCodeBlocks (html) {
  return html.replace(/<pre><code class="language-([\w-]+)">([\s\S]*?)<\/code><\/pre>/g, (block, language, code) => {
    if (!hljs.getLanguage(language)) {
      return block
    }
    // marked escaped the code; highlight.js escapes it again
    const textarea = document.createElement('textarea')
    textarea.innerHTML = code
    const highlighted = hljs.highlight(textarea.value.replace(/\n$/, ''), { language }).value
    return `<pre><code class="code language-${language}">${highlighted}</code></pre>`
  })
}
