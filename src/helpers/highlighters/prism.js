import Prism from 'prismjs'

// otherwise Prism looks for code in the whole page and highlights it on its own
Prism.manual = true

// HTML/XML, CSS and JavaScript are built in; the files of other languages look for a global Prism
window.Prism = Prism
const loading = import('prismjs/components/prism-json')

export const highlighter = (code, language) => loading.then(() => Prism.highlight(code, Prism.languages[language], language))
