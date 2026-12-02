The <code>dialog-box</code> component informs users about a specific task and may contain critical information, 
require decisions, or involve multiple tasks. Use dialogs sparingly because they are considered obtrusive UI. 
Built on top of our <a href="/ui/card" v-link>card</a>, <a href="/ui/icon" v-link>icon</a> and 
<a href="/ui/divider" v-link>divider</a> components and using the
<a href="/directives/scroll-lock" v-link>v-scroll-lock</a> directive internally, so the page doesn't scroll while it is open.

Show and hide it with <code>v-model:visible</code>. The user can close it with the close icon in the title bar
(<code>dismiss-button</code>), by double-clicking the title bar <code>icon</code>, or, if <code>persistent</code> is <code>false</code>,
by clicking the backdrop. With the default <code>persistent</code> set to <code>true</code>, a click on the backdrop only gives
a short "bounce" feedback. It also closes on route changes. If you hide the title bar or the close icon while it is persistent,
put your own close button in the content.

By default the dialog box is <code>modal</code>: a semi-transparent, blurred backdrop covers the page and blocks clicks on it.
Set <code>modal</code> to <code>false</code> to keep the page behind usable, or <code>modal-inert</code> to make the backdrop
transparent while still blocking clicks. <code>full-screen</code> makes it cover the whole viewport, with a scrollable content
area below the title bar.
