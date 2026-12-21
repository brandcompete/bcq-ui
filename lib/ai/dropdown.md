# Dropdown (`bc-dropdown`)

Docs: https://bcq-ui.brandcompete.com/forms/dropdown/

The `dropdown` component is used for collecting user provided information from a list of options, allowing single or multiple selection, filtering and much more. Works great with our [async-form](https://bcq-ui.brandcompete.com/forms/async-form/) and internally makes use of the awesome [vue-virtual-scroller](https://github.com/Akryum/vue-virtual-scroller/blob/master/packages/vue-virtual-scroller/README.md), developed by the founder of Vue [Guillaume Chau](https://github.com/Akryum).

## `<bc-dropdown>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Array |  | [] | If a dropdown array item looks like `{ label: 'Item Label', value: 'item-value' }`, the model will be `['item-value']`. The model is always an array, regardless of the `multiple` prop setting. Make sure you also check the `items`, `labelKey` and `labelValue` props |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `clearable` | Boolean |  | false | Shows a clear button in the header while something is selected; Delete or Backspace on the focused header clear too. Check also `icon-clear` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Apply the `error-css-class` prop |
| `error-css-class` | String |  | 'bc-dropdown-error' | Error CSS class |
| `expanded` | Boolean |  | false | Render as expanded, without header and not collapsible |
| `fuzzy-search` | Boolean |  | false | Fuzzy or exact search if `searchable` is enabled |
| `header-items` | Number |  | 10 | Max number of the displayed selected items in header. Useful when working with large arrays |
| `hint` | String |  | undefined | Optional component hint, rendered at the bottom right |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-clear` | String |  | 'close' | Clear [icon](https://bcq-ui.brandcompete.com/ui/icon/), if `clearable` is enabled |
| `icon-collapse` | String |  | 'chevron-up' | Collapse [icon](https://bcq-ui.brandcompete.com/ui/icon/), rendered on the right |
| `icon-expand` | String |  | 'chevron-down' | Expand [icon](https://bcq-ui.brandcompete.com/ui/icon/), rendered on the right |
| `icon-multiple-checked` | String |  | 'checkbox-marked-outline' | Checked item [icon](https://bcq-ui.brandcompete.com/ui/icon/) if `multiple` is enabled |
| `icon-multiple-unchecked` | String |  | 'checkbox-blank-outline' | Unchecked item [icon](https://bcq-ui.brandcompete.com/ui/icon/) if `multiple` is enabled |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-searchable` | String |  | 'magnify' | Searchable [icon](https://bcq-ui.brandcompete.com/ui/icon/) if `searchable` is enabled |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `items` | Array |  |  | Items array, `[{ label: String \| Number, value: String \| Number }]`; an item's optional `style` object styles its label in the list (e.g. a font shown in its own font). Check also the `labelKey` and `valueKey` props and the `v-model:value` |
| `items-z-index` | Number |  | 1100 | CSS `z-index` of the items list, a [popover](https://bcq-ui.brandcompete.com/ui/popover/) teleported to `.bc-app` (so containers with `overflow: hidden` don't clip it); above a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) (1000) by default |
| `label` | String |  | undefined | Optional component label, rendered at the top left |
| `label-key` | String \| Number |  | 'label' | Label key of an `items` array item |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ clear: 'Clear', dropdown: 'Select an option' }`: the clear button's name and the name of the dropdown when it has no `label` or `title` |
| `labels-uppercase` | Boolean |  | false | Sets `label` and `hint` to uppercase |
| `multiple` | Boolean |  | false | Allow multiple selection |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the `v-model:value` array (`minItems`, `maxItems` with `multiple`), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `searchable` | Boolean |  | false | Allow items filtering, check also `fuzzy-search` for more options |
| `searchable-color` | String |  | 'caution' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `search-label` | String |  | 'Filter Items...' | Search text field label |
| `searchable-no-results-text` | String |  | 'Nothing Found...' | Default message if `searchable` is enabled and the search yielded no results |
| `searchable-variant` | String |  | 'soft' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `sort` | Object |  | { descending: false } |  |
| `title` | String |  | undefined | Optional dropdown header hint |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `value-key` | String \| Number |  | 'value' | Value key of an `items` array item |
| `visible-items` | Number |  | 5 | Number of the items visible in the dropdown |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Array | Emitted on `v-model:value` update |
| `bc-dropdown-hide` | Event | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: closes the list unless the event's target is inside the dropdown or its list; a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) emits it on clicks in its body |
| `bc-tooltip:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted: on opening or closing the list, so an open [tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) doesn't cover it |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `top` | Top slot |
| `bottom` | Bottom slot |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |
| `clear()` | undefined | Empties the selection (emits `update:value` with `[]` only when something was selected) and closes the list |
| `focus()` | undefined | Focuses the header (with `expanded`, the list) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- the value is always an array, also for a single selection -->
        <bc-dropdown v-model:value="country" :items="countries" label="Country" icon="earth" searchable hint="Type to filter" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ country.join(', ') || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-dropdown v-model:value="toppings" :items="pizzaToppings" label="Toppings" icon="pizza" multiple :header-items="2" :error="toppings.length > 3" :hint="toppings.length > 3 ? 'At most 3 toppings' : 'Pick up to 3'" />
        <p :class="['mt-2', 'opacity-70']">Value: {{ toppings.join(', ') || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- long lists are virtualized; label-key/value-key read other item fields -->
        <bc-dropdown v-model:value="employee" :items="employees" label-key="name" value-key="id" label="Assignee" icon="account" searchable fuzzy-search :visible-items="6" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <bc-dropdown :value="['eu-central']" :items="regions" label="Region (locked)" disabled />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    // 144 people from every first/last name combination
    const first = ['Anna', 'Ben', 'Clara', 'David', 'Elena', 'Felix', 'Greta', 'Hugo', 'Ida', 'Jonas', 'Lena', 'Max']
    const last = ['Bauer', 'Fischer', 'Hoffmann', 'Ivanova', 'Klein', 'Meyer', 'Novak', 'Petrov', 'Schulz', 'Wagner', 'Weber', 'Wolf']
    return {
      country: ['de'],
      toppings: ['mozzarella', 'basil'],
      employee: [],
      countries: [
        { label: 'Austria', value: 'at' },
        { label: 'Bulgaria', value: 'bg' },
        { label: 'France', value: 'fr' },
        { label: 'Germany', value: 'de' },
        { label: 'Italy', value: 'it' },
        { label: 'Netherlands', value: 'nl' },
        { label: 'Spain', value: 'es' },
        { label: 'Switzerland', value: 'ch' }
      ],
      pizzaToppings: [
        { label: 'Mozzarella', value: 'mozzarella' },
        { label: 'Basil', value: 'basil' },
        { label: 'Mushrooms', value: 'mushrooms' },
        { label: 'Olives', value: 'olives' },
        { label: 'Pineapple (sold out)', value: 'pineapple', disabled: true },
        { label: 'Salami', value: 'salami' }
      ],
      employees: first.flatMap((firstName, i) => last.map((lastName, j) => ({ id: i * last.length + j + 1, name: `${firstName} ${lastName}` }))),
      regions: [
        { label: 'EU Central (Frankfurt)', value: 'eu-central' },
        { label: 'US East (Virginia)', value: 'us-east' }
      ]
    }
  }
}
</script>
```
