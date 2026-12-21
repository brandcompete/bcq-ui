<!-- a pattern: # digit, A letter, N letter or digit, * any character, \ makes the next one literal -->
<input v-model="date" v-mask="'##.##.####'" />

<!-- a function of the current text returning the pattern -->
<input v-model="card" v-mask="text => /^3[47]/.test(text) ? '#### ###### #####' : '#### #### #### ####'" />

<!-- options -->
<input v-model="iban" v-mask="{
  mask: String | Function,
  case: String,         // 'upper' or 'lower': the case of the letters filling the tokens
  placeholder: String   // e.g. '_': the input's placeholder becomes the pattern, ____ ____
}" @mask-complete="complete = $event.detail" />
