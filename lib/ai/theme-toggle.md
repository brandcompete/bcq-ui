# Theme Toggle (`bc-theme-toggle`)

Docs: https://bcq-ui.brandcompete.com/ui/theme-toggle/

The `theme-toggle` [component](https://bcq-ui.brandcompete.com/ui/) is a button switching between the light and the dark theme, its sun turning into a moon. Bind it to [<bc-app>](https://bcq-ui.brandcompete.com/content/app/)'s `dark`; it can also remember the choice in `localStorage`, follow the system setting until it is clicked, and let the new theme spread over the page in a circle from the button. It is a toggle button for screen readers, pressed while the dark theme is on.

## `<bc-theme-toggle>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:dark` | Boolean |  | false | Whether the dark theme is on; bind it to [<bc-app>](https://bcq-ui.brandcompete.com/content/app/)'s `dark` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `follow-system` | Boolean |  | false | Without a stored choice, starts with the system's light or dark setting and follows its changes until the toggle is clicked |
| `inert` | Boolean |  | false | Sets the component to inert |
| `labels` | Object |  | {} | The button's name and tooltip, merged over `{ dark: 'Dark theme' }`; the button is pressed while the dark theme is on |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'md' | `xs`, `sm`, `md`, `lg` or `xl` (28 to 52px) |
| `storage-key` | String |  | undefined | A `localStorage` key keeping the choice: read on mounting (emitting `update:dark` when it differs) and written on every click |
| `variant` | String |  | 'ghost' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `view-transition` | Boolean |  | false | The new theme spreads over the page in a circle from the button (View Transitions API); without browser support, and under reduced motion, it switches at once |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:dark` | Boolean | Emitted on updating the `v-model:dark` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `toggle()` | undefined | Switches the theme, as a click does |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4', 'flex', 'align-items-center']">
    <!-- the app's theme is <bc-app :dark="dark"> in App.vue, the root component; in your app, bind its own state
         (e.g. a Pinia store) instead of $root -->
    <bc-theme-toggle v-model:dark="$root.dark" storage-key="example-dark" view-transition size="lg" />
    <span :class="['ml-3']">The {{ $root.dark ? 'dark' : 'light' }} theme is on</span>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
```
