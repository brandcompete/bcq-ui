# Async Form (`bc-async-form`)

Docs: https://bcq-ui.brandcompete.com/forms/async-form/

Async-form is an HTML form on steroids and works perfectly with the rest of the [form elements](https://bcq-ui.brandcompete.com/forms/) included in BCQ. Its fields can have validation `rules`: each field checks them on focus out and shows the first failed rule's message in its hint area, and on submitting the form checks them all, focuses the first invalid field and emits `invalid` instead of `submit`. The demo below uses the [text-field](https://bcq-ui.brandcompete.com/forms/text-field/), [autocomplete](https://bcq-ui.brandcompete.com/forms/autocomplete/), [number-field](https://bcq-ui.brandcompete.com/forms/number-field/), [dropdown](https://bcq-ui.brandcompete.com/forms/dropdown/), [tree-select](https://bcq-ui.brandcompete.com/forms/tree-select/), [segmented-control](https://bcq-ui.brandcompete.com/forms/segmented-control/), [date-picker](https://bcq-ui.brandcompete.com/forms/date-picker/), [time-picker](https://bcq-ui.brandcompete.com/forms/time-picker/), [date-time-picker](https://bcq-ui.brandcompete.com/forms/date-time-picker/), [otp-input](https://bcq-ui.brandcompete.com/forms/otp-input/), [chip-input](https://bcq-ui.brandcompete.com/forms/chip-input/), [editor](https://bcq-ui.brandcompete.com/forms/editor/), [rating](https://bcq-ui.brandcompete.com/forms/rating/), [slider](https://bcq-ui.brandcompete.com/forms/slider/), [range-slider](https://bcq-ui.brandcompete.com/forms/range-slider/), [knob](https://bcq-ui.brandcompete.com/forms/knob/), [upload](https://bcq-ui.brandcompete.com/forms/upload/), [switcher](https://bcq-ui.brandcompete.com/forms/switcher/), [color-picker](https://bcq-ui.brandcompete.com/ui/color-picker/), [radio-group](https://bcq-ui.brandcompete.com/forms/radio-group/), [checkbox-group](https://bcq-ui.brandcompete.com/forms/checkbox-group/), [btn-group](https://bcq-ui.brandcompete.com/ui/btn-group/), [calendar](https://bcq-ui.brandcompete.com/ui/calendar/), [shortcut-input](https://bcq-ui.brandcompete.com/forms/shortcut-input/), [signature-pad](https://bcq-ui.brandcompete.com/forms/signature-pad/) and [checkbox](https://bcq-ui.brandcompete.com/forms/checkbox/), grouped into labeled sections with [fieldset](https://bcq-ui.brandcompete.com/forms/fieldset/). To build such a form from data (JSON) instead of markup, use the [schema-form](https://bcq-ui.brandcompete.com/forms/schema-form/). For signing in, there is a ready-made [auth-form](https://bcq-ui.brandcompete.com/forms/auth-form/).

## `<bc-async-form>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `accept-charset` | String |  | undefined | Specifies the character encodings that are to be used for the form submission |
| `action` | String |  | undefined | URL to which the form will be submitted |
| `autocomplete` | String |  | 'on' | Enable or disable the form auto completion, one of `on` or `off` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `enctype` | String |  | application/x-www-form-urlencoded | Form data enctype, one of `text/plain`, `multipart/form-data` or `application/x-www-form-urlencoded` |
| `form-data` | Object | yes | {} | Input field models |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `name` | String |  | undefined | Optional form `name` attribute |
| `method` | String |  | GET | Form method, one of `GET`, `POST`, `PUT`, `DELETE`, etc. |
| `novalidate` | Boolean |  | false | Submits without checking the fields' `rules` (and without the browser's own checks, as the HTML attribute) |
| `rule-messages` | Object |  | {} | The built-in rules' messages for every field in the form, merged over the defaults, e.g. for translations: `invalid`, `required`, `min`, `max`, `minLength`, `maxLength`, `minItems`, `maxItems`, `pattern`, `email`, `minStrength`, and `checking`, the text shown while a slow (async) check runs; `{min}` etc. are replaced with the rule's value. A rule's own `message` wins |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `submit` | Object - the form-data prop | Emitted on submitting, once every field's `rules` passed (async rules included) |
| `reset` | Object - the form-data prop | Emitted on resetting; set the values back in the handler, the form then hides the fields' messages |
| `default` | Default | Default JavaScript events |
| `invalid` | Array - `[{ name, label, message }]` | Emitted instead of `submit` when a field's `rules` failed, the fields in the form's order; the first one gets the focus |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |
| `top` | Top slot |
| `bottom` | Bottom slot |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks every field's `rules` (showing all messages); resolves to whether all passed |
| `resetValidation()` | undefined | Hides every field's message |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- submit/reset are handled in the page (no page reload); both events pass form-data back. Submitting checks every
         field's rules first: invalid fields show their message and the first one gets the focus -->
    <bc-async-form :form-data="form" :disabled="sending" autocomplete="off" @submit="send" @invalid="onInvalid" @reset="clear">
      <template v-slot:top>
        <h3 :class="['mb-4']">Contact sales</h3>
      </template>
      <bc-grid>
        <bc-grid-col :span="12" :md="6" :class="['p-1']">
          <bc-text-field v-model:value="form.name" name="name" label="Name" icon-left="account" :rules="['required']" />
        </bc-grid-col>
        <bc-grid-col :span="12" :md="6" :class="['p-1']">
          <bc-text-field v-model:value="form.email" name="email" label="Email" type="email" icon-left="email" :rules="['required', 'email']" />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-dropdown v-model:value="form.plan" name="plan" label="Plan" :items="plans" :visible-items="plans.length" :rules="[{ required: true, message: 'Choose a plan' }]" />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-1']">
          <bc-text-field v-model:value="form.message" name="message" label="Message" multiline :rows="3" hint="At most 300 characters" :rules="[{ maxLength: 300 }]" />
        </bc-grid-col>
      </bc-grid>
      <template v-slot:bottom>
        <bc-container :class="['flex', 'gap-2', 'mt-4']">
          <bc-btn type="submit" icon-left="send" :loading="sending">Send</bc-btn>
          <bc-btn type="reset" variant="outline">Reset</bc-btn>
        </bc-container>
      </template>
    </bc-async-form>
    <p :class="['mt-4', 'opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      sending: false,
      status: 'Not sent yet',
      form: { name: '', email: '', plan: ['team'], message: '' },
      plans: [
        { label: 'Starter', value: 'starter' },
        { label: 'Team', value: 'team' },
        { label: 'Enterprise', value: 'enterprise' }
      ]
    }
  },
  methods: {
    // a real app would post formData with fetch() here
    send (formData) {
      this.sending = true
      setTimeout(() => {
        this.sending = false
        this.status = `Sent: ${formData.name || 'anonymous'}, ${formData.plan.join(', ')} plan`
      }, 1000)
    },
    // errors: [{ name, label, message }] of the fields whose rules failed
    onInvalid (errors) {
      this.status = `Not sent: ${errors.map(error => error.label).join(', ')}`
    },
    clear () {
      this.form = { name: '', email: '', plan: ['team'], message: '' }
      this.status = 'Form cleared'
    }
  }
}
</script>
```
