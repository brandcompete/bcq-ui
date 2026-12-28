<template>
  <div :class="['p-4']">
    <bc-heading tag="h1" font-size="2xl" :divider="true">Hello world</bc-heading>
    <p :class="['mt-3']">
      Your Becquerel UI project is ready. Edit <code>app/pages/index.vue</code> and save to see your changes.
    </p>
    <p :class="['mt-3']">
      All components, directives and utility classes, with live demos and code examples, are on the
      <a href="https://bcq-ui.brandcompete.com/" target="_blank" :class="['underline']">Becquerel UI website</a>.
    </p>
    <bc-btn color="primary" tag="a" href="https://bcq-ui.brandcompete.com/" target="_blank" :class="['mt-3']">
      Docs & Demo Website
    </bc-btn>
    <bc-heading tag="h2" font-size="lg" :class="['mt-6']">What's installed</bc-heading>
    <ul :class="['mt-2', 'pl-5', 'list-disc']">
      <li><span :class="['font-semibold']">Nuxt</span>: pages are rendered on the server (this text is in the page's source), every file in <code>app/pages/</code> is a route</li>
      <li><span :class="['font-semibold']">Becquerel UI</span>, set up in <code>app/plugins/bcq-ui.js</code>, theme variables in <code>app/assets/css/variables.css</code></li>
      <!-- installed options -->
    </ul>
    <bc-heading tag="h2" font-size="lg" :class="['mt-6']">Messages and dialogs</bc-heading>
    <p :class="['mt-2']">
      One line each through <code>this.$bcq</code>, shown by the app-wide components in <code>app/app.vue</code>:
    </p>
    <div :class="['flex', 'flex-wrap', 'gap-2', 'mt-2']">
      <bc-btn color="success" @click="$bcq.snackbar('Saved', { color: 'success' })">Snackbar</bc-btn>
      <bc-btn color="primary" variant="outline" @click="askToDelete">Confirm</bc-btn>
    </div>
    <!-- examples -->
  </div>
</template>
<script>
export default {
  name: 'PageIndex',
  methods: {
    // confirm() resolves true or false once the user answers
    askToDelete () {
      this.$bcq.confirm({ title: 'Delete the draft?', message: 'This cannot be undone.', confirmLabel: 'Delete', color: 'danger' }).then(confirmed => {
        this.$bcq.notify({ text: confirmed ? 'The draft was deleted.' : 'Nothing was deleted.', color: confirmed ? 'danger' : 'secondary' })
      })
    }
  }
}
</script>
