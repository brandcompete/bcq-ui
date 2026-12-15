# Empty (`bc-empty`)

Docs: https://bcq-ui.brandcompete.com/ui/empty/

Complementary component for displaying notifications about missing data, 404 pages, etc. similar to [alert](https://bcq-ui.brandcompete.com/ui/alert/) and [banner](https://bcq-ui.brandcompete.com/ui/banner/), but less prominent.

## `<bc-empty>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `divider` | Boolean |  | true | Show a divider between the `title` and the `sub-title` |
| `font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `grayscale` | Boolean |  | true | Render with grayscale filter applied |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-size` | String |  | '2xl' | Optional icon font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `opacity` | Number |  | 50 | Optional component [opacity](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |
| `sub-title` | String |  | undefined | Sub-title |
| `sub-title-font-size` | String |  | 'md' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `title` | String |  | undefined | Title |
| `title-font-size` | String |  | 'xl' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |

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
    <bc-card elevation="none" :border-width="1" :class="['mb-4']">
      <bc-card-title>Tasks ({{ tasks.length }})</bc-card-title>
      <bc-divider />
      <bc-card-text>
        <bc-container v-for="(task, index) in tasks" :key="task" :class="['flex', 'align-items-center', 'justify-content-between', 'py-1']">
          <span>{{ task }}</span>
          <bc-btn icon="check" size="sm" variant="ghost" color="success" title="Done" @click="tasks.splice(index, 1)" />
        </bc-container>
        <!-- shown once the list is empty; the default slot holds an action -->
        <bc-empty v-if="!tasks.length" icon="check-all" title="All done" sub-title="No open tasks left" :class="['py-6']">
          <bc-btn size="sm" variant="soft" icon-left="refresh" :class="['mt-4']" @click="reset">Restore tasks</bc-btn>
        </bc-empty>
      </bc-card-text>
    </bc-card>
    <bc-empty icon="inbox-outline" title="Your inbox is empty" :divider="false" :opacity="80" icon-size="3xl" title-font-size="lg" />
  </bc-container>
</template>
<script>
const TASKS = ['Review pull request #214', 'Book flights to Berlin', 'Send the invoice to Acme Corp']

export default {
  name: 'PageExample',
  data () {
    return {
      tasks: TASKS.slice()
    }
  },
  methods: {
    reset () {
      this.tasks = TASKS.slice()
    }
  }
}
</script>
```
