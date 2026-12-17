# Tour (`bc-tour`)

Docs: https://bcq-ui.brandcompete.com/ui/tour/

A guided tour, or product walkthrough, for onboarding users and introducing new features. Step by step, it dims the page around one element, a CSS selector or an element per step, and shows a panel next to it with a title, text and Back/Next/Skip buttons. The panel flips to the side with more room, and off-screen targets are scrolled into view. A step's `beforeShow` can open a section or tab first. The panel is a dialog that takes the focus; Escape skips the tour and the arrow keys move between steps.

## `<bc-tour>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:step` | Number |  | 0 | The index of the current step |
| `v-model:visible` | Boolean |  | false | Whether the tour runs. Setting it to `true` starts at `step`; also the `start()` method |
| `allow-interaction` | Boolean |  | false | The highlighted element can be clicked and typed into during its step. Otherwise the whole page is blocked |
| `arrow` | Boolean |  | true | A callout arrow on the panel pointing at the highlighted element. It follows the side the panel ends up on and is left out when the panel can't sit next to the element |
| `backdrop` | Boolean |  | true | Dims the page around the highlighted element. Without it, the element gets a ring |
| `closable` | Boolean |  | true | The tour can be ended early, with the Skip button and Escape |
| `close-on-backdrop` | Boolean |  | false | A click outside the panel and the highlighted element ends the tour (with `closable`) |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the buttons |
| `elevation` | String |  | 'lg' | The panel's shadow, one of the [elevation](https://bcq-ui.brandcompete.com/content/elevation/) classes |
| `keyboard` | Boolean |  | true | The left and right arrow keys go back and forth (not while typing in a field) |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ tour: 'Tour', next: 'Next', previous: 'Back', finish: 'Finish', skip: 'Skip', progress: '{current} of {total}' }`; `tour` names steps without a title for screen readers |
| `padding` | Number |  | 6 | Space around the highlighted element, in px. A step's own `padding` wins |
| `placement` | String |  | 'bottom' | Where the panel goes: `top`, `bottom`, `left` or `right` of the element, optionally with `-start` or `-end` (e.g. `'bottom-start'`). It flips to the other side when there is more room there. A step's own `placement` wins |
| `radius` | Number |  | 8 | Corner radius of the highlight, in px |
| `roundness` | String |  | 'md' | The panel's roundness. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-progress` | Boolean |  | true | Shows `labels.progress`, e.g. 2 of 5, in the panel |
| `size` | String |  | 'sm' | Font size of the panel. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `steps` | Array |  | [] | The steps: `[{ target, title, text, placement, padding, beforeShow }]`. `target` is a CSS selector or an element; without one (or when it doesn't appear) the step shows in the middle of the screen. `beforeShow` is a function called before the step shows, e.g. to open a section or switch a tab; a returned Promise is waited for. Other keys are free for the slots |
| `teleport-to` | String \| Boolean |  | '.bc-app' | Where the tour is rendered (a CSS selector), or `false` to render it in place |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the Next button |
| `width` | String |  | '320px' | The panel's width, at most the screen's |
| `z-index` | Number |  | 1050 | CSS `z-index`: above dialogs (1000), below popovers (1100), so popovers opened by a step still show |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `finish` | - | Emitted when the tour is done (Finish on the last step, or `finish()`) |
| `skip` | Number | Emitted when the tour is ended early (Skip, Escape, `close()`), with the index of the step it was on |
| `update:step` | Number | Emitted on updating the `v-model:step` |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The panel's content instead of the step's `text`. Slot props: `step` (the step object), `index`, `total`, `next()`, `previous()` and `close()` |
| `actions` | The buttons at the bottom of the panel, with the same slot props |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `start(index)` | - | Starts the tour at a step (default 0) |
| `next()` | - | Goes to the next step, or finishes on the last one |
| `previous()` | - | Goes to the previous step |
| `goTo(index)` | - | Goes to a step |
| `finish()` | - | Ends the tour as done |
| `close()` | - | Ends the tour early |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2']">
      <bc-btn id="tour-start" icon-left="play" @click="visible = true">Start the tour</bc-btn>
      <bc-btn id="tour-save" variant="outline" icon-left="content-save">Save</bc-btn>
      <bc-btn id="tour-share" variant="outline" icon-left="share-variant">Share</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">{{ result }}</p>
    <bc-tour
      v-model:visible="visible"
      :steps="steps"
      @finish="result = 'Finished'"
      @skip="result = `Skipped on step ${$event + 1}`" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      result: '',
      steps: [
        { title: 'Welcome', text: 'A short tour of the toolbar. Escape skips it.' },
        { target: '#tour-save', title: 'Save', text: 'Saves your changes.' },
        { target: '#tour-share', title: 'Share', text: 'Invite others to edit with you.', placement: 'right' }
      ]
    }
  }
}
</script>
```
