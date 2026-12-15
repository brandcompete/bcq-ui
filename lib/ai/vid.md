# Video (`bc-vid`)

Docs: https://bcq-ui.brandcompete.com/ui/vid/

A [component](https://bcq-ui.brandcompete.com/ui/) that makes easy the seamless embedding of videos from multiple sources such as YouTube, Vimeo, Facebook or self-hosted files.

## `<bc-vid>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `height` | Number |  | 314 | Video width |
| `src` | String | yes | undefined | Video src |
| `title` | String |  | 'Video' | The name of the video's frame for screen readers, e.g. the video's title |
| `width` | Number |  | 560 | Video width |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `load` | Object | Emitted on video `load` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="(video, index) in videos" :key="video" size="xs" :variant="index === current ? 'solid' : 'outline'" @click="current = index">Video {{ index + 1 }}</bc-btn>
    </bc-container>
    <!-- width and height only set the aspect ratio: the video fills its container -->
    <bc-vid :src="videos[current]" :width="16" :height="9" @load="loaded++" />
    <p :class="['mt-2', 'opacity-70']">Iframe loads: {{ loaded }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      current: 0,
      loaded: 0,
      videos: [
        'https://www.youtube.com/embed/1Gi5KtoWY8U',
        'https://www.youtube.com/embed/46qjDJ0lLdE',
        'https://www.youtube.com/embed/xSayYNy28TA'
      ]
    }
  }
}
</script>
```
