import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

// loaded once; the code is plain until then
const loading = createHighlighterCore({
  langs: [
    import('shiki/langs/css.mjs'),
    import('shiki/langs/javascript.mjs'),
    import('shiki/langs/json.mjs'),
    import('shiki/langs/xml.mjs')
  ],
  themes: [
    import('shiki/themes/github-light.mjs'),
    import('shiki/themes/github-dark.mjs')
  ],
  engine: createJavaScriptRegexEngine()
})

// defaultColor: false leaves it to the block to follow the app's theme
export const highlighter = (code, language) => loading.then(shiki => shiki.codeToHtml(code, {
  lang: language,
  themes: { light: 'github-light', dark: 'github-dark' },
  defaultColor: false
}))
