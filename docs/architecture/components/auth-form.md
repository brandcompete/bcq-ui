# `<bc-auth-form>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

- **No requests, no storage**: signing in is the app's `authenticate(data)` and `connectProvider(provider)` props, both returning a Promise (`run()`); without them the component only emits `submit`/`connect` and the app sets `loading`. It never stores the last used provider either: `last-used` is a prop.
- `run()` calls the function synchronously, inside the click, because browsers block popups opened later. Attempts are numbered: `cancel()` and a mode change make a running one's answer count for nothing (a closed OAuth popup often never settles its promise). A rejection without a reason means "cancelled by the user": no error, no `failure` event.
- Only an object's `message` in the result is shown, never a plain string: `authenticate` may resolve to a token.
- **Known providers** are in `auth-form/providers.js` (`toProvider()` merges an object over them). Icons come from mdi, which dropped some brands (Discord, Amazon), so those need an `image` or the `provider-icon` slot. Black brands have no `brandColor`: their icon keeps the theme's text color.
- **Modes** (`signin`, `signup`, `reset`): `modes` are the ones the user can switch to. The `<bc-async-form>` is keyed by the mode, so the fields are new elements: password managers read `autocomplete` (`current-password`/`new-password`) when a field appears. Passwords are cleared on a switch, the username stays.
- The form is `method="post"`: if it is sent before the scripts run (server-side rendering), a GET would put the password in the address.
- `setForm()` (a function ref, since the form is replaced per mode) sets the native `noValidate`: the browser's email check would stop the submit event before the rules run. `<bc-async-form>`'s own `novalidate` turns the rules off too, so it can't be used.
- `password-rules` only apply to `signup`: an existing password may be older than the rules.
- While busy, the fields stay usable (`inert`/`readonly` would drop the focus after pressing Enter); a second submit is ignored in `onSubmit()`. Provider links (`href`) can't be disabled, so `onProviderClick()` prevents them.
- The message's `role="status"` element is always rendered (live regions only announce what is added); the alert inside is `role="none"`.
