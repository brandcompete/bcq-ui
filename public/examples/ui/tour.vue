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
