# Auth Form (`bc-auth-form`)

Docs: https://bcq-ui.brandcompete.com/forms/auth-form/

The `auth-form` [component](https://bcq-ui.brandcompete.com/forms/) is a sign-in form: buttons for providers such as Google, GitHub or a passkey, and optional fields for a username (or email) and password. It can also switch to signing up and to resetting a password, or ask for an email only. Known providers are set by name, your own as objects. The component sends and stores nothing itself: you pass functions that return a Promise, and it shows the loading state, the errors and the messages. Built on [async-form](https://bcq-ui.brandcompete.com/forms/async-form/).

## `<bc-auth-form>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:error` | String |  | undefined | An error shown above the form. Set by the component when `authenticate` or `connect-provider` is rejected, and cleared on the next attempt |
| `v-model:mode` | String |  | 'signin' | What the form is for: `'signin'`, `'signup'` or `'reset'` (asks for the username only, without providers) |
| `v-model:password` | String |  | '' | The password; cleared when the mode changes |
| `v-model:remember` | Boolean |  | false | Whether the `remember-me` checkbox is checked |
| `v-model:username` | String |  | '' | The username or email |
| `authenticate` | Function |  | undefined | `(data) => Promise`, called with `{ mode, username, password, remember }` (only what the mode asks for) once the fields are valid. The form is loading until it settles; a rejected one shows its error's message, and `{ message: '...' }` as the result shows that message. Rejecting without a reason shows nothing |
| `brand-colors` | Boolean |  | true | Shows the known providers' icons in their brand's color, except on `solid` buttons |
| `color` | String |  | 'primary' | Color of the submit button. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `confirm-password` | Boolean |  | false | Asks for the password twice when signing up |
| `connect-provider` | Function |  | undefined | `(provider) => Promise`, called when a provider without a `href` is clicked, e.g. to open its popup. Works like `authenticate`; reject without a reason when the user closes the popup |
| `credentials` | Boolean |  | true | Shows the username and password fields; `false` leaves only the providers |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `icon-hide` | String |  | 'eye-off' | Icon of the button hiding the password |
| `icon-password` | String |  | 'lock-outline' | Icon of the password fields |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-show` | String |  | 'eye' | Icon of the button showing the password |
| `icon-username` | String |  | 'account-outline' | Icon of the username field |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute, without the disabled look |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ signinTitle: 'Sign in', signupTitle: 'Create an account', resetTitle: 'Reset your password', signinSubmit: 'Sign in', signupSubmit: 'Create account', resetSubmit: 'Send reset link', passwordlessSubmit: 'Email me a link', provider: 'Continue with {provider}', providers: 'Other ways to continue', lastUsed: 'Last used', divider: 'or', username: 'Username', email: 'Email', password: 'Password', confirmPassword: 'Confirm password', showPassword: 'Show password', hidePassword: 'Hide password', passwordsDiffer: 'The passwords do not match', remember: 'Remember me', forgot: 'Forgot password?', signupText: 'No account yet?', signupLink: 'Sign up', signinText: 'Already have an account?', signinLink: 'Sign in', back: 'Back to sign in', failed: 'Something went wrong, please try again' }` |
| `last-used` | String |  | undefined | Name of the provider marked as last used. The component doesn't store it: save it on `success` |
| `loading` | Boolean \| String |  | false | Shows the submit button (`true`) or a provider (its name) as loading, when you only use the events |
| `max-width` | String |  | '24rem' | Maximum width, any CSS length |
| `message` | String |  | undefined | A message above the form, e.g. that a link was sent |
| `modes` | Array |  | ['signin'] | The modes the user can switch to: `'signup'` and `'reset'` add their links |
| `name` | String |  | undefined | The form's `name` |
| `password-rules` | Array |  | [{ minLength: 8 }] | Validation rules for a new password (`signup`), after `'required'`; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `passwordless` | Boolean |  | false | Asks for the username or email only, e.g. to send a sign-in link |
| `provider-color` | String |  | 'secondary' | Color of the provider buttons. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `provider-layout` | String |  | 'list' | `'list'` (one per row), `'grid'` (side by side, only the names) or `'icons'` |
| `provider-position` | String |  | 'top' | Shows the providers above (`'top'`) or below (`'bottom'`) the fields |
| `provider-variant` | String |  | 'outline' | Variant of the provider buttons. One of the [UI color variants](https://bcq-ui.brandcompete.com/content/colors/) |
| `providers` | Array |  | [] | Names (`apple`, `bitbucket`, `facebook`, `github`, `gitlab`, `google`, `linkedin`, `microsoft`, `passkey`, `slack`, `spotify`, `sso`, `steam`, `twitch`) or objects: `{ name, label, icon, iconProvider, image, brandColor, color, variant, href, disabled }`. Only `name` is needed; a known name's values can be replaced. With a `href` the button is a link |
| `remember-me` | Boolean |  | false | Shows the remember me checkbox when signing in |
| `roundness` | String |  | 'sm' | Roundness of the fields and buttons. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rule-messages` | Object |  | {} | Texts of the validation rules, as on the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) |
| `show-title` | Boolean |  | true | Shows the mode's title |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `strength-meter` | Boolean |  | false | Shows how strong a new password is (`signup`) |
| `title-tag` | String |  | 'h2' | HTML tag of the title |
| `username-rules` | Array |  | [] | Validation rules for the username, after `'required'` (and `'email'`) |
| `username-type` | String |  | 'text' | `'text'` asks for a username, `'email'` for an email address |
| `variant` | String |  | 'solid' | Variant of the submit button. One of the [UI color variants](https://bcq-ui.brandcompete.com/content/colors/) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `connect` | Object | Emitted when a provider is clicked, with the provider |
| `failure` | Object | Emitted when `authenticate` or `connect-provider` is rejected with a reason: `{ mode, provider, error }`; `provider` is its name, or `null` for the fields |
| `invalid` | Array | Emitted when the form is submitted with invalid fields: `[{ name, label, message }]` |
| `submit` | Object | Emitted when the form is submitted and valid: `{ mode, username, password, remember }`, only what the mode asks for |
| `success` | Object | Emitted when `authenticate` or `connect-provider` is resolved: `{ mode, provider, result }` |
| `update:error` | String | Emitted when the error changes |
| `update:mode` | String | Emitted when the user switches the mode |
| `update:password` | String | Emitted when the password changes |
| `update:remember` | Boolean | Emitted when the checkbox changes |
| `update:username` | String | Emitted when the username changes |

### Slots

| Slot | Description |
| --- | --- |
| `fields` | More fields before the submit button, e.g. a name or the terms; their `rules` are checked with the others. Slot props: `mode` and `busy` |
| `footer` | Below the form, e.g. links to the terms. Slot props: `mode` |
| `header` | Replaces the title, e.g. with a logo. Slot props: `mode` |
| `provider-icon` | Replaces the providers' icons, e.g. with an SVG. Slot props: `provider` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `cancel()` | undefined | Stops waiting for the running attempt; its answer is ignored |
| `focus()` | undefined | Focuses the first field, or the first provider without fields |
| `resetValidation()` | undefined | Hides the fields' messages without checking |
| `validate()` | Promise | Checks the fields and shows their messages; resolves to whether all are valid |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-auth-form
      v-model:mode="mode"
      :modes="['signin', 'signup', 'reset']"
      :providers="providers"
      username-type="email"
      remember-me
      confirm-password
      strength-meter
      :authenticate="authenticate"
      :connect-provider="connectProvider"
      @success="onSuccess">
      <!-- fields of your own, checked with the others -->
      <template v-slot:fields="{ mode }">
        <bc-checkbox v-if="mode === 'signup'" v-model:checked="terms" label="I accept the terms" :rules="[{ required: true, message: 'Please accept the terms' }]" />
      </template>
    </bc-auth-form>
    <p :class="['mt-3', 'text-sm', 'text-center', 'opacity-70']">{{ result || 'The password "wrong" fails' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      mode: 'signin',
      terms: false,
      result: '',
      // known providers by name, your own as objects
      providers: ['google', 'github', { name: 'acme', label: 'Acme', icon: 'domain' }]
    }
  },
  methods: {
    // your request to the server; a rejected promise shows its message
    authenticate ({ mode, username, password }) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (password === 'wrong') {
            reject(new Error('Wrong email or password'))
          } else {
            resolve(mode === 'reset' ? { message: `We sent a link to ${username}` } : {})
          }
        }, 1000)
      })
    },
    // e.g. open the provider's popup here
    connectProvider () {
      return new Promise(resolve => setTimeout(resolve, 1000))
    },
    onSuccess ({ mode, provider }) {
      this.result = `${mode}: done${provider ? ` with ${provider}` : ''}`
    }
  }
}
</script>
```
