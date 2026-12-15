# Breadcrumbs (`bc-breadcrumbs`, `bc-breadcrumbs-item`)

Docs: https://bcq-ui.brandcompete.com/ui/breadcrumbs/

The `breadcrumbs` component (or "breadcrumb trail") is a type of secondary navigation scheme that reveals the user's location in a website or application. The term comes from the Hansel and Gretel fairy tale in which the two title children drop breadcrumbs to form a trail back to their home. Check the breadcrumbs navigation top right on this website.

## `<bc-breadcrumbs>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `divider` | String |  | '&raquo;' | Optional breadcrumb items separator |
| `font-size` | String |  | 'sm' | One of the text size [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ breadcrumbs: 'Breadcrumbs' }`, the name of the navigation |
| `last-item-disabled` | Boolean |  | true | Disable the last breadcrumb item (current route) |
| `target` | String |  | '_self' | One of the HTML `target` attribute values |
| `underline` | Boolean |  | true | Underline links by default |
| `use-router` | Boolean |  | true | Render breadcrumbs as `'router-link'` or `'a'` tags |
| `x-align` | String |  | 'left' | One of the alignment [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot to render the `<bc-breadcrumb-item />` items |

## `<bc-breadcrumbs-item>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `to` | String | yes | undefined | Used as `'to'` or `'href'` depending on the `use-router` prop of the parent `<bc-breadcrumb />` element |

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
    <!-- no vue-router in this project: use-router off renders plain links -->
    <bc-breadcrumbs :use-router="false" :class="['mb-4']">
      <bc-breadcrumbs-item v-for="item in path" :key="item.to" :to="item.to">{{ item.label }}</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="/" font-size="md" :underline="false" :class="['mb-4']">
      <bc-breadcrumbs-item v-for="item in path" :key="item.to" :to="item.to">{{ item.label }}</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="&rsaquo;" x-align="center" :last-item-disabled="false" :class="['mb-4']">
      <bc-breadcrumbs-item to="#settings">Settings</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="#settings/account">Account</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="#settings/account/security">Security</bc-breadcrumbs-item>
    </bc-breadcrumbs>
    <bc-breadcrumbs :use-router="false" divider="&rarr;" x-align="right" target="_blank">
      <bc-breadcrumbs-item to="https://github.com/vuejs">GitHub</bc-breadcrumbs-item>
      <bc-breadcrumbs-item to="https://github.com/vuejs/core">vuejs/core</bc-breadcrumbs-item>
    </bc-breadcrumbs>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      path: [
        { label: 'Home', to: '#home' },
        { label: 'Products', to: '#products' },
        { label: 'Laptops', to: '#products/laptops' },
        { label: 'ThinkPad X1 Carbon', to: '#products/laptops/x1-carbon' }
      ]
    }
  }
}
</script>
```
