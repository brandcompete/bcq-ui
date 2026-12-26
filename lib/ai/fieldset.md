# Fieldset (`bc-fieldset`)

Docs: https://bcq-ui.brandcompete.com/forms/fieldset/

The `fieldset` component groups related form fields into a section with a title, built on the native `<fieldset>` and `<legend>`, so screen readers announce the group by its name and `disabled` turns off every field inside at once. It adds an icon, a description, a badge such as "Optional", buttons in the header, a footer, an error for rules over several fields and a collapsible mode for long forms. It comes in three looks, outlined, tinted or as a plain heading, and shows which section has the focus.

## `<bc-fieldset>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:expanded` | Boolean |  | true | Whether a `collapsible` fieldset is open; the legend toggles it |
| `badge` | String |  | undefined | A small pill after the legend, e.g. `Optional` or `Required` |
| `collapsible` | Boolean |  | false | Turns the legend into a button that opens and closes the fields (`aria-expanded`); closed fields are `inert`, so Tab skips them, and stay in the form |
| `color` | String |  | primary | The accent of the icon and of the focus highlight: one of the [UI colors](https://bcq-ui.brandcompete.com/content/ui-colors/) |
| `description` | String |  | undefined | A short text under the legend, read after the group's name (`aria-describedby`); the `description` slot replaces it |
| `disabled` | Boolean |  | false | Disables every field inside at once, as the native `<fieldset disabled>` does (the legend's toggle stays usable) |
| `elevation` | String |  | undefined | The shadow of the `outline` and `soft` variants: `xs`, `sm`, `md`, `lg` |
| `error` | Boolean\|String |  | false | Marks the section red; a text is shown under the legend and announced to screen readers, e.g. for a rule over several fields |
| `focus-accent` | Boolean |  | true | Shows where the focus is: the border (`outline`), a bar at the start (`soft`) or the line under the header (`ghost`) take the accent while a field inside has the focus |
| `icon` | String |  | undefined | An icon before the legend, in the accent color |
| `icon-provider` | String |  | mdi | The icon font of `icon` |
| `inert` | Boolean |  | false | Makes the fieldset and its fields `inert` |
| `legend` | String |  | undefined | The section's title, a real `<legend>` that names the group for screen readers; the `legend` slot replaces it |
| `roundness` | String |  | md | The corners of the `outline` and `soft` variants: `none`, `xs`, `sm`, `md`, `lg`, `xl` |
| `variant` | String |  | outline | `outline`: a border; `soft`: a background tinted with the color; `ghost`: no box, a line under the header (for long forms) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:expanded` | Boolean | Emitted on updating the `v-model:expanded` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The fields; lay them out with [bc-grid](https://bcq-ui.brandcompete.com/content/grid/) or [bc-auto-grid](https://bcq-ui.brandcompete.com/content/auto-grid/) |
| `legend` | The legend's content, instead of `legend` (keep it short: it is the group's name) |
| `description` | The text under the legend, instead of `description` |
| `actions` | Buttons at the end of the header, e.g. Reset or Copy from billing address |
| `footer` | A row under the fields, right-aligned, e.g. Save for this section; it closes with the fields |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `toggle()` | undefined | Opens or closes a `collapsible` fieldset |
| `expand()` | undefined | Opens it |
| `collapse()` | undefined | Closes it |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <form @submit.prevent="saved = true">
      <bc-fieldset legend="Contact" icon="account-outline" description="How we can reach you" badge="Required">
        <bc-grid :gutter="2">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
            <bc-text-field v-model:value="name" label="Name" autocomplete="name" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
            <bc-text-field v-model:value="email" label="E-mail" type="email" autocomplete="email" />
          </bc-grid-col>
        </bc-grid>
      </bc-fieldset>
      <bc-fieldset v-model:expanded="moreOpen" legend="More options" icon="tune" collapsible variant="soft" color="discovery" :class="['mt-4']">
        <bc-checkbox v-model:checked="newsletter" label="Send me the newsletter" />
        <template v-slot:footer>
          <bc-btn type="submit" size="sm">Save</bc-btn>
        </template>
      </bc-fieldset>
    </form>
    <p :class="['opacity-70', 'mt-3']">More options {{ moreOpen ? 'open' : 'closed' }}{{ saved ? ' · saved' : '' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      name: '',
      email: '',
      newsletter: false,
      moreOpen: true,
      saved: false
    }
  }
}
</script>
```
