The <code>auth-form</code> <a href="/forms" v-link>component</a> is a sign-in form: buttons for providers such as Google,
GitHub or a passkey, and optional fields for a username (or email) and password. It can also switch to signing up and to
resetting a password, or ask for an email only. Known providers are set by name, your own as objects. The component sends
and stores nothing itself: you pass functions that return a Promise, and it shows the loading state, the errors and the
messages. Built on <a href="/forms/async-form" v-link>async-form</a>.
