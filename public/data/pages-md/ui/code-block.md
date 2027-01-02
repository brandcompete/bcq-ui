The <code>code-block</code> <a href="/ui" v-link>UI component</a> shows source code with a copy button, line numbers,
highlighted lines, a title and its language; long lines scroll or wrap. The colors come from a highlighter you pass as a
function, e.g. <code>highlight.js</code>, <code>Shiki</code> or <code>Prism</code>, so the library brings none of its own and
your app loads only the languages it needs. Its light and dark colors fit highlight.js and Prism. Without a
highlighter the code is plain and readable. Its HTML goes into the page as it is, so the highlighter has to escape the code,
as these three do.
