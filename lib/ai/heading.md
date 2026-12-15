# Heading (`bc-heading`)

Docs: https://bcq-ui.brandcompete.com/content/heading/

The `heading` component provides a consistent way to render titles using the predefined [typography](https://bcq-ui.brandcompete.com/content/typography/) treatments of our design system. It supports multiple font sizes and styles to match different heading levels and visual hierarchies. The component allows configurable padding and margin for flexible spacing within layouts. An optional [divider](https://bcq-ui.brandcompete.com/ui/divider/) can be displayed to visually separate the heading from surrounding content.

## `<bc-heading>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | String |  | undefined |  |
| `tag` | String |  | 'div' | HTML tag or Vue component. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `font-size` | String |  | 'sm' | One of the text size [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `font-weight` | String |  | 'semibold' | One of the font weight [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `divider` | Boolean |  | true | Render a divider below the text |
| `divider-margin` | Array |  | [] | Array of [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS margin classes |
| `padding` | Array |  | [] | Array of [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS padding classes |
| `margin` | Array |  | [] | Array of [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS margin classes |
| `to` | String |  | undefined |  |
| `truncate` | Boolean |  | true | Apply CSS ellipsis |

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
    <bc-heading font-size="xl" font-weight="bold" :margin="['mb-4']" :divider-margin="['mt-2']">Account settings</bc-heading>
    <bc-heading :margin="['mb-2']" :divider-margin="['mt-1']">Profile</bc-heading>
    <p :class="['text-sm', 'mb-4']">Your name, photo and contact details.</p>
    <!-- without the divider, rendered as an h3 -->
    <bc-heading tag="h3" font-size="lg" :divider="false" :margin="['mb-2']">Notifications</bc-heading>
    <p :class="['text-sm', 'mb-4']">Choose which e-mails you receive.</p>
    <!-- a link, with the long text truncated -->
    <bc-container :style="{ maxWidth: '360px' }">
      <bc-heading tag="a" href="https://github.com" font-weight="medium" :divider-margin="['mt-1']">
        Connected accounts: GitHub, GitLab, Bitbucket and Azure DevOps
      </bc-heading>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
```
