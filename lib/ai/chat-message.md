# Chat Message (`bc-chat-message`, `bc-chat-typing`)

Docs: https://bcq-ui.brandcompete.com/ui/chat-message/

The `chat-message` component is one bubble of a chat or comment thread, for support widgets and AI assistants: received messages on the left, `sent` ones on the right. Several messages of one sender form a group with `first` and `last`: the name on the first, the [avatar](https://bcq-ui.brandcompete.com/ui/avatar/) on the last, joined corners in between. It shows a time and a delivery `status` (with Retry on errors), plain text or sanitized `html`, and an `actions` slot for reactions. `<bc-chat-typing>` is the "…" bubble while someone types. Put both in a `role="log"` element, so screen readers announce new messages.

## `<bc-chat-message>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `avatar` | String |  | undefined | Image URL of the sender's [avatar](https://bcq-ui.brandcompete.com/ui/avatar/), shown next to the last message of a group. Without an image, `avatar-props` alone (e.g. `{ color: 'success' }`) shows the initials of `name` |
| `avatar-props` | Object |  | {} | Further [avatar](https://bcq-ui.brandcompete.com/ui/avatar/) props, merged over `{ size: '32px', elevation: 'none', borderWidth: 0, fontSize: 'xs' }` |
| `color` | String |  | undefined | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the bubble. Defaults to `primary` for `sent` messages and a neutral grey for received ones |
| `first` | Boolean |  | true | The first message of a group (one sender's messages in a row): shows the name. Set to `false` on the following messages, which then join the bubble above with a tighter corner |
| `html` | Boolean |  | false | `text` is HTML: it is sanitized (no scripts, styles or unsafe links) and rendered. Otherwise it is plain text, line breaks kept |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`, for the status icons |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ you: 'You', sending: 'Sending', sent: 'Sent', delivered: 'Delivered', read: 'Read', error: 'Not sent', retry: 'Retry' }`. The status texts are read by screen readers, `you` names own messages without a `name` |
| `last` | Boolean |  | true | The last message of a group: shows the avatar. Set to `false` on the messages before it, which then join the bubble below with a tighter corner |
| `locale` | String |  | undefined | BCP 47 locale for a `time` given as a Date or a timestamp, e.g. `'de-DE'`. Defaults to the browser's locale |
| `max-width` | String |  | '75%' | Maximum width of the bubbles, as a CSS width |
| `name` | String |  | undefined | The sender's name, shown above the first message of a group and read by screen readers before every message |
| `roundness` | String |  | '2xl' | The bubbles' corner radius: one of the `border-radius` sizes of the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/), `'full'`, or a CSS length |
| `sent` | Boolean |  | false | An own message: on the right, in `primary` by default |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `status` | String |  | undefined | The delivery status, an icon after the time: `'sending'`, `'sent'`, `'delivered'`, `'read'` or `'error'` (in red, with a Retry button emitting `retry`) |
| `status-icons` | Object |  | {} | [Icons](https://bcq-ui.brandcompete.com/ui/icon/) of the statuses, merged over `{ sending: 'clock-outline', sent: 'check', delivered: 'check-all', read: 'check-all', error: 'alert-circle-outline' }` |
| `text` | String \| Array |  | undefined | The message. An array of strings is shown as one bubble per string |
| `time` | String \| Date \| Number |  | undefined | When the message was sent: a string is shown as it is, a Date or a timestamp is formatted as the `locale`'s time (e.g. `14:30` or `2:30 PM`) |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the bubble (with a `color`, or on sent messages) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `avatar-click` | MouseEvent | Emitted on clicking the avatar. Only with a listener the avatar is a button (named by `name`) |
| `retry` | MouseEvent | Emitted on clicking the Retry button of a message with `status` `'error'` |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The bubble's content instead of `text`, e.g. markdown, an attachment or a card |
| `avatar` | The avatar, shown on the `last` message of a group |
| `name` | The name above the `first` message of a group |
| `meta` | The line below the bubbles, instead of the time and the status |
| `actions` | Buttons next to the bubbles (reactions, copy, reply), visible while the message is hovered or has the focus, and always on touch screens |

## `<bc-chat-typing>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `avatar` | String |  | undefined | Image URL of the typing person's avatar. Without an image, `avatar-props` alone shows the initials of `name` |
| `avatar-props` | Object |  | {} | Further [avatar](https://bcq-ui.brandcompete.com/ui/avatar/) props, as in `bc-chat-message` |
| `color` | String |  | undefined | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the bubble. Defaults to a neutral grey |
| `labels` | Object |  | {} | Texts for screen readers, merged over `{ typing: '{name} is typing', someone: 'Someone is typing' }` |
| `name` | String |  | undefined | Who is typing, announced to screen readers |
| `roundness` | String |  | '2xl' | The bubble's corner radius, as in `bc-chat-message` |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, with a `color` |
| `visible` | Boolean |  | true | Shows the bubble. The component stays rendered when hidden, so screen readers hear it appear (a live region only announces changes) |

### Slots

| Slot | Description |
| --- | --- |
| `avatar` | The avatar |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- a log: screen readers announce the messages added to it -->
    <div role="log" aria-label="Chat" :class="['p-2']">
      <bc-chat-message
        v-for="{ message, first, last } in groupedMessages"
        :key="message.id"
        :text="message.text"
        :sent="message.sent"
        :name="message.sent ? undefined : 'Anna Berg'"
        :avatar-props="message.sent ? {} : { color: 'success', variant: 'solid' }"
        :first="first"
        :last="last"
        :time="message.time"
        :status="message.status"
        @retry="send(message)" />
      <bc-chat-typing :visible="typing" name="Anna Berg" :avatar-props="{ color: 'success', variant: 'solid' }" />
    </div>
    <form :class="['flex', 'gap-2', 'pt-2']" @submit.prevent="submit">
      <bc-text-field v-model:value="draft" placeholder="Write a message..." :class="['flex-1']" />
      <bc-btn type="submit" elevation="none" :disabled="!draft.trim()">Send</bc-btn>
    </form>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      draft: '',
      typing: false,
      messages: [
        { id: 1, sent: false, text: ['Hi! I\'m Anna from support.', 'How can I help?'], time: new Date() },
        { id: 2, sent: true, text: 'Where is my order?', time: new Date(), status: 'read' }
      ]
    }
  },
  computed: {
    // one sender's messages in a row are a group: the name on the first, the avatar on the last
    groupedMessages () {
      return this.messages.map((message, index) => ({
        message,
        first: this.messages[index - 1]?.sent !== message.sent,
        last: this.messages[index + 1]?.sent !== message.sent
      }))
    }
  },
  methods: {
    submit () {
      const message = { id: Date.now(), sent: true, text: this.draft.trim(), time: new Date(), status: 'sending' }
      this.draft = ''
      this.messages.push(message)
      this.send(message)
    },
    // a pretend server: delivered, then Anna types and answers
    send (message) {
      message.status = 'sending'
      setTimeout(() => {
        message.status = 'delivered'
        this.typing = true
        setTimeout(() => {
          this.typing = false
          message.status = 'read'
          this.messages.push({ id: Date.now(), sent: false, text: 'Let me check that for you.', time: new Date() })
        }, 1500)
      }, 500)
    }
  }
}
</script>
```
