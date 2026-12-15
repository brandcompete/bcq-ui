# Kbd (`bc-kbd`)

Docs: https://bcq-ui.brandcompete.com/ui/kbd/

You can use the `kbd` [component](https://bcq-ui.brandcompete.com/ui/) to display a keyboard key.

## `<bc-kbd>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `display` | String |  | 'flex' | Default CSS `display` |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `value` | String, Number | yes | undefined | Keyboard key to display |
| `variant` | String |  | 'outline' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2', 'mb-4']">
      <span>Copy:</span>
      <bc-kbd value="⌘" display="inline-flex" />
      <span>+</span>
      <bc-kbd value="C" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-kbd v-for="variant in variants" :key="variant" :variant="variant" value="K" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-kbd v-for="color in colors" :key="color" :color="color" variant="soft" value="Esc" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2']">
      <bc-kbd v-for="size in sizes" :key="size" :size="size" value="A" display="inline-flex" />
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">Last key pressed: <bc-kbd v-if="lastKey" :value="lastKey" color="success" variant="solid" display="inline-flex" /><span v-else>press any key</span></p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      lastKey: null,
      variants: ['solid', 'soft', 'outline', 'ghost'],
      colors: ['primary', 'secondary', 'success', 'info', 'discovery', 'caution', 'danger'],
      sizes: ['xs', 'sm', 'md', 'lg']
    }
  },
  mounted () {
    document.addEventListener('keydown', this.onKeyDown)
  },
  beforeUnmount () {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown ($event) {
      this.lastKey = $event.key === ' ' ? 'Space' : $event.key
    }
  }
}
</script>
```
