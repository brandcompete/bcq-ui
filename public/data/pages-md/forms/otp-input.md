The <code>otp-input</code> component is for one-time passwords and verification codes, such as the codes sent by SMS or email:
one square <a href="/forms/text-field" v-link>text field</a> per character, bound with <code>v-model:value</code>. Typing moves
to the next field, pasting fills them all, and <code>characters</code> decides what is accepted (digits by default, which also brings
up the number keyboard on phones). Once every field is filled it emits <code>complete</code> with the code, the moment to verify it.
