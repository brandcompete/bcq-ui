<bc-async-form :form-data="validation">
  <bc-text-field
    v-model:value="validation.username"
    name="username"
    label="Username"
    hint="Try admin or root"
    validate-on="input"
    :validate-debounce="400"
    :rules="usernameRules" />
  <bc-text-field
    v-model:value="validation.email"
    name="email"
    type="email"
    label="Email"
    :rules="['required', 'email']" />
  <bc-text-field
    v-model:value="validation.password"
    name="password"
    type="password"
    label="Password"
    validate-on="input"
    reveal
    :rules="passwordRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { username: '', email: '', password: '' },
      usernameRules: [
        'required',
        { minLength: 3 },
        { pattern: '[a-z0-9_]+', message: 'Only lowercase letters, digits and _' },
        // async: a server would answer whether the name is free, here a timeout pretends to
        value => new Promise(resolve => {
          setTimeout(() => {
            resolve(['admin', 'root'].includes(value) ? `${value} is taken` : true)
          }, 500)
        })
      ],
      passwordRules: [
        'required',
        { minLength: 8 },
        value => /\d/.test(value) || 'Add at least one digit'
      ]
    }
  }
}
</script>
