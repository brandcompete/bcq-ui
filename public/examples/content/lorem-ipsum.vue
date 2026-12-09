<template>
  <bc-container :class="['p-4']">
    <!-- placeholder text while prototyping a layout -->
    <bc-grid>
      <bc-grid-col :span="12" :md="8" :class="['p-2']">
        <bc-heading font-size="lg" :margin="['mb-2']" :divider-margin="['mt-1']">Article</bc-heading>
        <bc-lorem-ipsum :repeats="paragraphs" />
        <bc-container display="flex" :class="['gap-2']">
          <bc-btn size="sm" variant="soft" icon-left="plus" @click="paragraphs++">Add paragraph</bc-btn>
          <bc-btn size="sm" variant="ghost" :disabled="paragraphs === 1" @click="paragraphs--">Remove</bc-btn>
        </bc-container>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-heading font-size="lg" :margin="['mb-2']" :divider-margin="['mt-1']">Sidebar</bc-heading>
        <!-- other tags, sizes and spacing -->
        <bc-lorem-ipsum tag="blockquote" font-size="xs" :repeats="2" :items-margin="['mb-4', 'pl-2', 'border-left-3', 'border-solid', 'border-grey']" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      paragraphs: 2
    }
  }
}
</script>
