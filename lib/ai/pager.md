# Pager (`bc-pager`)

Docs: https://bcq-ui.brandcompete.com/ui/pager/

The `pager` component is used to separate long sets of data so that it is easier for a user to consume information. To maintain the current page, simply supply a `v-model:page` attribute.

## `<bc-pager>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:page` | Number | yes | undefined | Current selected page, zero-based: `0` is the first page |
| `align` | String |  | 'center' | Horizontal alignment, one of `'left'`, `'center'` or `'right'` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `ellipsis` | Boolean |  | false | With `visible-pages` (5 or more): the first and last pages are always shown and the skipped pages are replaced by `…`, e.g. `1 … 4 5 6 … 100`. `visible-pages` is then the total number of slots, ellipses included |
| `first-last-buttons` | Boolean |  | true | Show first and last buttons |
| `font-weight` | String |  | 'medium' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icons` | Object |  | { prev: 'chevron-left', next: 'chevron-right', first: 'chevron-double-left', last: 'chevron-double-right' } |  |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ first: 'First page', last: 'Last page', next: 'Next page', page: 'Page {page}', pager: 'Pagination', previous: 'Previous page' }`; `pager` names the navigation, the others the buttons |
| `pages` | Number | yes | undefined | Number of pages |
| `prev-next-buttons` | Boolean |  | true | Show previous and next buttons |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `visible-pages` | Number |  | 0 | Maximum number of page buttons, a window around the current page (see `ellipsis`). `0` shows all pages |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:page` | Number | Current selected page |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- v-model:page is zero-based -->
    <bc-pager v-model:page="page" :pages="10" />
    <p :class="['mt-2', 'mb-6', 'text-center', 'opacity-70']">Page {{ page + 1 }} of 10</p>
    <bc-pager v-model:page="bigPage" :pages="100" :visible-pages="7" ellipsis color="discovery" variant="soft" />
    <p :class="['mt-2', 'mb-6', 'text-center', 'opacity-70']">Page {{ bigPage + 1 }} of 100 (7 slots with ellipses)</p>
    <bc-pager v-model:page="smallPage" :pages="5" :first-last-buttons="false" align="right" variant="outline" size="md" />
    <bc-pager v-model:page="smallPage" :pages="5" :class="['mt-4']" disabled />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      page: 0,
      bigPage: 49,
      smallPage: 2
    }
  }
}
</script>
```
