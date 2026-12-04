The <code>chip-input</code> component collects a list of short values, such as tags, keywords or email addresses, and shows each one
as a <a href="/ui/chip" v-link>chip</a> in front of a <a href="/forms/text-field" v-link>text field</a>. Type a value and press
Enter or comma to add it, paste a whole list at once, remove chips with their dismiss icon or Backspace, and double-click one to edit it.
The chips are bound with <code>v-model:chips</code>; duplicates, a maximum and your own <code>validate</code> rules are covered too.
