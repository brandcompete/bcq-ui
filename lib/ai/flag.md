# Flag (`bc-flag`)

Docs: https://bcq-ui.brandcompete.com/ui/flag/

The `flag` component is a quick and easy way to add beautiful flags to your projects. The Flag Icons have been created by [Panayiotis Lipiridis](https://flagicons.lipis.dev/) and are also available on [GitHub](https://github.com/lipis/flag-icon-css). They are not included by default in BCQ, so if you plan on using the `flag` you need to include them from CDN or import them as a JavaScript module as shown below.

## `<bc-flag>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `code` | String | yes | undefined | Country code, i.e. `'bg'` |
| `elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `href` | String |  | undefined | URL/URI if `tag` is `'a'` |
| `square` | Boolean |  | false | Render as 1/1 or 4/3 aspect-ratio |
| `tag` | String |  | 'span' | Root element HTML tag |
| `to` | String |  | undefined | URI if `tag` is `'router-link'` |
| `width` | String |  | '100%' | CSS `width` in any suitable unit |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-2']">
      <bc-btn
        v-for="language in languages"
        :key="language.code"
        :variant="language.code === selected.code ? 'solid' : 'ghost'"
        size="sm"
        @click="selected = language">
        <bc-flag :code="language.flag" width="1.25em" elevation="none" :class="['mr-2']" />
        {{ language.name }}
      </bc-btn>
    </bc-container>
    <p :class="['mb-6', 'opacity-70']">Language: {{ selected.name }} ({{ selected.code }})</p>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4']">
      <bc-flag code="jp" width="96px" elevation="md" />
      <bc-flag code="ch" square width="72px" />
      <bc-flag code="br" square width="72px" :class="['border-round-full', 'overflow-hidden']" />
      <!-- tag="a" makes the flag a link -->
      <bc-flag code="eu" tag="a" href="https://european-union.europa.eu" target="_blank" width="96px" title="European Union" />
    </bc-container>
  </bc-container>
</template>
<script>
// the flag images are not part of bcq-ui: usually the stylesheet goes into index.html
// or comes from `npm install flag-icons`; this example adds it at runtime
const FLAG_ICONS_CSS = 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@latest/css/flag-icons.min.css'

export default {
  name: 'PageExample',
  data () {
    const languages = [
      { code: 'en-GB', name: 'English', flag: 'gb' },
      { code: 'de-DE', name: 'Deutsch', flag: 'de' },
      { code: 'fr-FR', name: 'Français', flag: 'fr' },
      { code: 'es-ES', name: 'Español', flag: 'es' },
      { code: 'bg-BG', name: 'Български', flag: 'bg' }
    ]
    return {
      languages,
      selected: languages[0]
    }
  },
  mounted () {
    if (!document.querySelector(`link[href="${FLAG_ICONS_CSS}"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = FLAG_ICONS_CSS
      document.head.appendChild(link)
    }
  }
}
</script>
```
