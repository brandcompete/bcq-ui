# Scratch Card (`bc-scratch-card`)

Docs: https://bcq-ui.brandcompete.com/ui/scratch-card/

The `scratch-card` [UI component](https://bcq-ui.brandcompete.com/ui/) hides its content under a cover that is scratched off with the mouse or a finger, for prizes, discount codes and small games. Once enough is gone, the rest fades away by itself. The cover takes a theme color and your text, or an image. A reveal button serves everyone who can't scratch. Hidden content is still in the page, so decide on real prizes on your server and load them when the scratching starts.

## `<bc-scratch-card>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:revealed` | Boolean |  | false | Whether the cover is gone; set it to `false` for a whole cover again |
| `brush-size` | Number |  | 40 | How wide the brush is, in pixels. Its bristles leave streaks and a loose edge, which a second stroke takes off |
| `color` | String |  | 'secondary' | The theme color of the cover and the button |
| `cover-image` | String |  | undefined | The address of an image for the cover, in place of the color and text; it fills the card, cut where it has another shape |
| `disabled` | Boolean |  | false | The card can't be scratched or revealed |
| `elevation` | String |  | 'md' | One of the [elevation](https://bcq-ui.brandcompete.com/content/elevation/) classes |
| `inert` | Boolean |  | false | Makes the card unusable without changing its look |
| `labels` | Object |  | {} | Texts merged over `{ card: 'Scratch card', cover: 'Scratch here', reveal: 'Reveal', revealed: 'Revealed' }`: `cover` is printed on the cover (empty for none), `card` names the card for screen readers and `revealed` is announced to them |
| `roundness` | String |  | 'lg' | One of the `border-radius` [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-button` | Boolean |  | false | Always shows the reveal button, e.g. for people who can't drag. Otherwise it only appears when it has the keyboard focus; screen readers always find it |
| `threshold` | Number |  | 50 | How many percent have to be scratched off before the rest of the cover goes by itself |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `progress` | Number | The percent scratched off so far, while scratching |
| `reveal` | undefined | The cover is gone, by scratching, the button or `reveal()`, e.g. for [confetti](https://bcq-ui.brandcompete.com/ui/particles/) |
| `start` | undefined | The first scratch on a whole cover, or the reveal button, e.g. to load the prize |
| `update:revealed` | Boolean | Emitted on updating the `v-model:revealed` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | What is under the cover; its size is the card's. Gets `revealed`. Until then it can't be focused or read by screen readers |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `reset()` | undefined | Puts a whole cover on again |
| `reveal()` | undefined | Takes the cover off |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-scratch-card ref="card" v-model:revealed="revealed" color="discovery" :class="['example-card']" @start="loadPrize" @progress="percent = $event" @reveal="$bcq.confetti()">
      <bc-container :class="['p-4', 'text-center']">
        <p :class="['m-0', 'text-3xl', 'font-bold']">{{ prize }}</p>
        <p :class="['m-0', 'mt-2', 'opacity-70']">your discount</p>
      </bc-container>
    </bc-scratch-card>
    <p :class="['my-3']">{{ revealed ? 'Revealed' : `${percent}% scratched off` }}</p>
    <bc-btn icon-left="refresh" @click="again">New card</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      percent: 0,
      prize: '…',
      revealed: false
    }
  },
  methods: {
    // for real prizes ask your server here, so nobody finds them in the page before
    loadPrize () {
      const prizes = ['5 %', '10 %', '20 %', '50 %']
      this.prize = prizes[Math.floor(Math.random() * prizes.length)]
    },
    again () {
      this.percent = 0
      this.prize = '…'
      this.$refs.card.reset()
    }
  }
}
</script>
<style>
.example-card
{
  max-width: 20rem;
}
</style>
```
