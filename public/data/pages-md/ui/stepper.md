The <code>stepper</code> component guides users through a process in a defined order, one step at a time: sign-ups,
checkouts, setup wizards or long forms split into parts. Each step is a <code>&lt;bc-stepper-step&gt;</code> with a
<code>label</code> (and an optional <code>hint</code> and <code>icon</code>) shown in the header, and its content in the default
slot. Only the current step's content is shown. Built on top of our <a href="/ui/btn" v-link>button</a> and
<a href="/ui/icon" v-link>icon</a> components.

The current step is bound with <code>v-model:step</code> (zero-based). The built-in previous and next buttons
(<code>actions</code>, on by default) move one step at a time; on the last step the next button finishes the stepper and
emits <code>complete</code>. To use your own buttons, turn <code>actions</code> off and call the <code>next()</code>,
<code>previous()</code> and <code>goTo()</code> methods through a template ref.

By default the step headers only show the progress. With <code>editable</code> they become clickable, so users can go back
to a previous step or on to the next one, but never skip a step and its conditions. Add <code>non-linear</code> to let them
jump to any step.

A step can require a condition before the user moves on. Bind its <code>valid</code> prop to it, e.g.
<code>:valid="accepted"</code>, or pass a <code>before-leave</code> function for checks that need code, such as a server-side
validation: it may return a Promise, and the next button shows a loading state until it resolves. If the condition isn't
fulfilled, the stepper stays on the step and shows it in the error state. Going back never checks conditions.

Only the current step's content is rendered, so a step's content is created again when the user comes back to it. Values bound
with <code>v-model</code> to your own data are kept, but state held inside components (e.g. a selected file) is lost. Set
<code>keep-alive</code> to keep the content of visited steps rendered and only hide it.

Set <code>vertical</code> to stack the steps, with the current step's content and buttons under its header: useful in narrow
layouts and side panels.
