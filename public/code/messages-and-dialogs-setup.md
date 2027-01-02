<!-- App.vue: the components $bcq talks to, once in the app -->
<bc-app>
  <bc-layout>...</bc-layout>
  <!-- $bcq.snackbar() -->
  <bc-snackbar />
  <!-- $bcq.notify() -->
  <bc-notification />
  <!-- $bcq.loading(); event-bus makes it listen -->
  <bc-loading-overlay event-bus />
  <!-- $bcq.confetti() -->
  <bc-confetti />
  <!-- $bcq.alert(), confirm() and prompt(); appearance="macos" for the macOS alert look -->
  <bc-confirm-dialog appearance="default" :labels="{ confirm: 'OK', cancel: 'Cancel' }" />
</bc-app>

<!-- Composition API: useBcq() returns the same object; call it at the top, not in a handler or after an await -->
<script setup>
import { useBcq } from '@martin.ivanov.brandcompete/bcq-ui'

const bcq = useBcq()
const remove = async () => {
  if (await bcq.confirm('Delete this file?')) {
    bcq.snackbar('Deleted')
  }
}
</script>
