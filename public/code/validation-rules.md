<template>
  <!-- the form checks every field's rules on submitting: submit when all pass, else invalid (the first invalid field gets the focus) -->
  <bc-async-form ref="form" :form-data="account" :rule-messages="ruleMessages" @submit="save" @invalid="errors = $event">
    <!-- checked on focus out (validate-on="blur", the default); a field showing a message is checked on every change -->
    <bc-text-field v-model:value="account.name" name="name" label="Name" :rules="['required', { minLength: 2 }]" />
    <bc-text-field v-model:value="account.email" name="email" label="Email" :rules="['required', 'email']" />
    <!-- checked while typing -->
    <bc-text-field v-model:value="account.password" name="password" type="password" label="Password" validate-on="input" :rules="passwordRules" />
    <!-- arrays: dropdowns, chip inputs, checkbox groups -->
    <bc-chip-input v-model:chips="account.tags" name="tags" label="Tags" :rules="[{ minItems: 2 }, { maxItems: 5 }]" />
    <bc-checkbox v-model:checked="account.terms" name="terms" label="I accept the terms" :rules="[{ required: true, message: 'Accept the terms to continue' }]" />
    <bc-btn type="reset">Reset</bc-btn>
    <bc-btn type="submit">Save</bc-btn>
  </bc-async-form>
</template>
<script>
export default {
  data () {
    return {
      account: {
        name: '',
        email: '',
        password: '',
        tags: [],
        terms: false
      },
      errors: [],
      // rules are checked in order and stop at the first failed one:
      // - strings: 'required', 'email'
      // - objects with one rule and an optional message: required, min, max (numbers), minLength, maxLength (text),
      //   minItems, maxItems (arrays), pattern (a RegExp, or a string matching the whole value), email,
      //   minStrength (a password strength level from 0 to 4, as the text field's strength meter shows it)
      // - functions of the value returning true, an error message, false (the invalid message) or a Promise of these
      // built-in rules other than required let empty values through, so optional fields are checked once filled in
      passwordRules: [
        'required',
        { minLength: 8 },
        { pattern: /[A-Z]/, message: 'Add an uppercase letter' },
        value => /\d/.test(value) || 'Add a digit'
      ],
      // the default messages, translated for every field in the form; {name} is replaced with the rule's value
      ruleMessages: {
        invalid: 'Ungültiger Wert',
        required: 'Pflichtfeld',
        min: 'Mindestens {min}',
        max: 'Höchstens {max}',
        minLength: 'Mindestens {minLength} Zeichen',
        maxLength: 'Höchstens {maxLength} Zeichen',
        minItems: 'Mindestens {minItems} auswählen',
        maxItems: 'Höchstens {maxItems} auswählen',
        pattern: 'Ungültiges Format',
        email: 'Ungültige E-Mail-Adresse',
        minStrength: 'Wählen Sie ein stärkeres Passwort'
      }
    }
  },
  methods: {
    save (account) {
      // every rule passed
    },
    // also from code: this.$refs.form.validate() resolves to true or false, this.$refs.form.resetValidation()
    // hides the messages; each field has validate() and resetValidation() too
    reset () {
      this.$refs.form.resetValidation()
    }
  }
}
</script>
