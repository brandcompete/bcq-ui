The <code>stepper</code> component guides users through a process one step at a time: sign-ups, checkouts, setup wizards
or long forms split into parts. Each <code>&lt;bc-stepper-step&gt;</code> has a <code>label</code> in the header and its
content in the default slot; <code>v-model:step</code> holds the current one. Steps can require a condition before moving on
(<code>valid</code>, or an async <code>before-leave</code> check), headers can be made clickable (<code>editable</code>), and the
steps can be stacked <code>vertical</code>ly for narrow layouts. Built on top of our <a href="/ui/btn" v-link>button</a> and
<a href="/ui/icon" v-link>icon</a> components.
