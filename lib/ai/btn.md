# Button (`bc-btn`)

Docs: https://bcq-ui.brandcompete.com/ui/btn/

The `btn` component is just a normal HTML button on steroids, which is also used internally by our [btn-group](https://bcq-ui.brandcompete.com/ui/btn-group/) component.

## `<bc-btn>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `font-weight` | String |  | 'medium' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `href` | String |  | undefined | HTML `href` attribute if the `tag` prop is `'a'` |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/). If `icon` is set, label is not shown. For buttons with icons, check the `icon-left` and `icon-right` props. Icons are hidden from screen readers, so give an icon-only button a name with an `aria-label` or `title` attribute |
| `icon-left` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) that will render on the left side of the button label |
| `icon-loading` | String |  | 'loading' | Loading [icon](https://bcq-ui.brandcompete.com/ui/icons/) for the `loading` prop |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-right` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) that will render in the right side of the button label |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `loading` | Boolean |  | false | Disables the component without a visual clue and shows the loading icon, set in the `icon-loading` prop |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `tag` | String |  | 'button' | HTML tag or Vue component. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `to` | String |  | undefined | If `tag='router-link'` you must provide the `to` URI |
| `type` | String |  | 'button' | One of `'button'`, `'submit'` or `'reset'` |
| `size` | String |  | 'sm' | Component size: the font size and the paddings. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `uppercase` | Boolean |  | false | Renders the button label uppercase |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="variant in variants" :key="variant" :variant="variant">{{ variant }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="color in colors" :key="color" :color="color" variant="soft">{{ color }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-save" :loading="saving" @click="save">Save</bc-btn>
      <bc-btn icon-right="arrow-right" variant="outline" size="md">Next</bc-btn>
      <bc-btn icon="heart" color="danger" variant="ghost" title="Like" />
      <bc-btn disabled>Disabled</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      saving: false,
      variants: ['solid', 'soft', 'outline', 'ghost'],
      colors: ['primary', 'secondary', 'success', 'info', 'discovery', 'caution', 'danger']
    }
  },
  methods: {
    save () {
      this.saving = true
      setTimeout(() => {
        this.saving = false
      }, 1500)
    }
  }
}
</script>
```
