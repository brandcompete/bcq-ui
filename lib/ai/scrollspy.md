# Scrollspy (`bc-scrollspy`)

Docs: https://bcq-ui.brandcompete.com/ui/scrollspy/

The `scrollspy` [component](https://bcq-ui.brandcompete.com/ui/) is an "On this page" navigation: links to the sections of a page or scroll box, with the one being read highlighted as you scroll. It builds the list from the headings of your content and keeps it up to date when the content changes, or takes your own items, e.g. for a long settings form. A click glides to the section, below a fixed header if there is one, and moves the keyboard focus along.

## `<bc-scrollspy>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:active` | String |  | undefined | Id of the section being read, `null` above the first one. Setting it scrolls to that section |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the bar beside the current link |
| `content` | String\|Object |  | undefined | Where the headings are looked for (a selector or an element), e.g. `'article'`; without it, in the `scroll-target` or the whole page |
| `hash` | Boolean |  | false | A click also puts the id of the section in the address, without a new entry in the browser's history |
| `headings` | String |  | 'h2, h3' | Selector of the headings to list, indented by their level. Headings without an `id` get one from their text |
| `items` | Array |  | undefined | Your own list instead of the headings: `[{ id, label, children }]`, with the ids of any elements; `children` are items of the next level |
| `label` | String |  | undefined | A title above the links, also the name of the navigation for screen readers |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `navigation` (`'On this page'`), the name without a `label` |
| `offset` | Number |  | 0 | Pixels covered at the top, e.g. by a fixed header: sections stop below it and count as reached there |
| `scroll-target` | String\|Object |  | undefined | The scroll container (a selector or an element); without it, the window |
| `size` | String |  | 'sm' | Font size, one of the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) for text sizes |
| `smooth` | Boolean |  | true | Glides to a clicked section; always jumps for visitors who prefer reduced motion |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:active` | String | Emitted on updating the `v-model:active`, when another section becomes the current one |

### Slots

| Slot | Description |
| --- | --- |
| `item` | Content of a link; gets `item` (your own item, or `{ id, label }` of a heading), `active` and `depth` (from 0) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `refresh()` | undefined | Looks for the headings again. Changes inside the content are noticed without it; needed when the `content` or `scroll-target` element itself appears later |
| `scrollTo(id)` | undefined | Scrolls to a section and makes it the current one |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid :gutter="2">
      <bc-grid-col :md="4" :xs="12">
        <!-- lists the h2 and h3 of the box; without scroll-target it follows the window -->
        <bc-scrollspy v-model:active="active" scroll-target="#example-article" label="On this page" />
        <bc-btn :class="['mt-3']" @click="active = 'water'">Go to Water</bc-btn>
      </bc-grid-col>
      <bc-grid-col :md="8" :xs="12">
        <div id="example-article" tabindex="0" :style="{ height: '320px', overflow: 'auto' }" :class="['p-3', 'border-round-md', 'shadow-sm']">
          <template v-for="section in sections" :key="section.id">
            <component :is="section.tag" :id="section.id">{{ section.title }}</component>
            <bc-lorem-ipsum :repeats="2" />
          </template>
        </div>
      </bc-grid-col>
    </bc-grid>
    <p :class="['text-sm', 'mt-3']">Reading: {{ active || 'the beginning' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      active: null,
      sections: [
        { id: 'beans', tag: 'h2', title: 'Beans' },
        { id: 'light-roasts', tag: 'h3', title: 'Light roasts' },
        { id: 'dark-roasts', tag: 'h3', title: 'Dark roasts' },
        { id: 'water', tag: 'h2', title: 'Water' },
        { id: 'brewing', tag: 'h2', title: 'Brewing' }
      ]
    }
  }
}
</script>
```
