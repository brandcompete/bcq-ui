The <code>pull-to-refresh</code> <a href="/ui" v-link>component</a> reloads its content when the user pulls it down
at the top, as in mobile apps. It is meant for app-like pages: lists in a scroll container (where the browser's own
gesture doesn't work) and installed web apps, which have no browser gesture at all. Releasing past
<code>distance</code> emits <code>refresh</code> with a <code>done</code> callback (or use
<code>v-model:refreshing</code>), and the <code>indicator</code> slot replaces the default spinner. Pulling is a touch
gesture (<code>mouse-pull</code> adds the mouse), so keep a refresh button for keyboard and desktop users: it can call
<code>trigger()</code>.
