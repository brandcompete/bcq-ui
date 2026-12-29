Async-form is an HTML form on steroids and works perfectly with the rest of the <a href="/forms" v-link>form elements</a> included in BCQ.
Its fields can have validation <code>rules</code>: each field checks them on focus out and shows the first failed rule's message in its hint area,
and on submitting the form checks them all, focuses the first invalid field and emits <code>invalid</code> instead of <code>submit</code>.
The demo below uses the <a href="/forms/text-field" v-link>text-field</a>, <a href="/forms/autocomplete" v-link>autocomplete</a>,
<a href="/forms/number-field" v-link>number-field</a>, <a href="/forms/dropdown" v-link>dropdown</a>,
<a href="/forms/tree-select" v-link>tree-select</a>, <a href="/forms/segmented-control" v-link>segmented-control</a>,
<a href="/forms/date-picker" v-link>date-picker</a>, <a href="/forms/time-picker" v-link>time-picker</a>,
<a href="/forms/date-time-picker" v-link>date-time-picker</a>,
<a href="/forms/otp-input" v-link>otp-input</a>, <a href="/forms/chip-input" v-link>chip-input</a>, <a href="/forms/editor" v-link>editor</a>,
<a href="/forms/rating" v-link>rating</a>, <a href="/forms/slider" v-link>slider</a>,
<a href="/forms/range-slider" v-link>range-slider</a>, <a href="/forms/knob" v-link>knob</a>, <a href="/forms/upload" v-link>upload</a>,
<a href="/forms/switcher" v-link>switcher</a>, <a href="/ui/color-picker" v-link>color-picker</a>,
<a href="/forms/radio-group" v-link>radio-group</a>, <a href="/forms/checkbox-group" v-link>checkbox-group</a>,
<a href="/ui/btn-group" v-link>btn-group</a>, <a href="/ui/calendar" v-link>calendar</a>,
<a href="/forms/shortcut-input" v-link>shortcut-input</a>, <a href="/forms/signature-pad" v-link>signature-pad</a> and
<a href="/forms/checkbox" v-link>checkbox</a>,
grouped into labeled sections with <a href="/forms/fieldset" v-link>fieldset</a>.
To build such a form from data (JSON) instead of markup, use the <a href="/forms/schema-form" v-link>schema-form</a>.
For signing in, there is a ready-made <a href="/forms/auth-form" v-link>auth-form</a>.
