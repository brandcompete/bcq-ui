# Avatar Group (`bc-avatar-group`)

Docs: https://bcq-ui.brandcompete.com/ui/avatar-group/

Avatar groups stack [avatars](https://bcq-ui.brandcompete.com/ui/avatar/) together with overlapping edges and different configuration props. Avatars with a `status` keep their [status dot](https://bcq-ui.brandcompete.com/ui/status-dot/) in the stack.

## `<bc-avatar-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `gap` | Number |  | -12 | Nested avatars overlap offset in pixels (`px` unit is added automatically). Both negative and positive values are supported |
| `limit` | Number |  | 0 | Visible items in the stack. If `limit` is more than `0`, the "+" avatar is rendered on the right |
| `limit-color` | String |  | 'secondary' | "+" avatar color, one of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `limit-elevation` | String |  | 'md' | "+" avatar elevation, One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `limit-font-weight` | String |  | 'normal' | "+" avatar font-weight, one of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `limit-font-size` | String |  | 'sm' | "+" avatar font-size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `limit-label` | Function |  | '+{hiddenAvatars}' | "+" avatar label |
| `limit-size` | String |  | '48px' | "+" avatar `width` and `height` |
| `limit-tile` | Boolean |  | false | Renders the "+" avatar as square or as circle |
| `limit-variant` | String |  | 'outline' | "+" avatar color variant, one of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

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
    <!-- limit shows the first avatars and a "+n" avatar for the rest -->
    <p :class="['text-sm', 'mb-2']">Project team</p>
    <bc-avatar-group :limit="4" :class="['mb-4', 'pl-4']">
      <bc-avatar v-for="person in team" :key="person" variant="soft" color="primary">{{ person }}</bc-avatar>
    </bc-avatar-group>
    <!-- the "+n" avatar has its own color, variant, size etc. -->
    <p :class="['text-sm', 'mb-2']">Reviewers</p>
    <bc-avatar-group :limit="3" limit-color="primary" limit-variant="solid" :class="['mb-4', 'pl-4']">
      <bc-avatar v-for="photo in photos" :key="photo" :src="`https://picsum.photos/seed/${photo}/200/200`" />
    </bc-avatar-group>
    <!-- a positive gap spaces them out instead of overlapping, limit-label formats the counter -->
    <p :class="['text-sm', 'mb-2']">Integrations</p>
    <bc-avatar-group :gap="8" :limit="4" :limit-label="count => `${count} more`" limit-font-size="xs" limit-tile>
      <bc-avatar v-for="icon in integrations" :key="icon" :icon="icon" tile color="secondary" />
    </bc-avatar-group>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      team: ['MS', 'JK', 'AT', 'LB', 'RC'],
      photos: ['maria', 'jonas', 'aiko', 'lena', 'omar', 'paul'],
      integrations: ['github', 'gitlab', 'slack', 'google-drive', 'dropbox', 'trello']
    }
  }
}
</script>
```
