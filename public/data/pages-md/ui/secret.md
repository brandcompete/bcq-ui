The <code>secret</code> <a href="/ui" v-link>UI component</a> hides a sensitive value, such as an API key, an IBAN or a
salary, until someone asks to see it. It can leave a few characters readable, hide itself again after a while and copy the
value without showing it. A <code>value</code> given as text is still in the page's memory, so it is only safe from people
looking at the screen; give a function instead, and the value is loaded only when it is revealed or copied.
