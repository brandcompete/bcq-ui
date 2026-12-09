<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="article in articles" :key="article.title" :span="12" :md="4" :class="['p-1']">
        <bc-card>
          <bc-card-text>
            <bc-heading font-size="md" :divider="false" :margin="['mb-1']">{{ article.title }}</bc-heading>
            <!-- click a text to expand or clamp it again -->
            <bc-multiline-ellipsis :line-clamp="expanded === article.title ? null : 3" :class="['cursor-pointer']" @click="toggle(article.title)">{{ article.text }}</bc-multiline-ellipsis>
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
    <bc-multiline-ellipsis tag="div" :line-clamp="1" :class="['mt-4', 'opacity-70']">A single clamped line: {{ articles[0].text }}</bc-multiline-ellipsis>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      expanded: null,
      articles: [
        { title: 'Release 3.9', text: 'This release adds a calendar, a date picker and a time picker to the form components, masks for text fields, resizable and reorderable columns for the data table and a command palette for quick navigation. All components keep their props and events, so upgrading needs no code changes.' },
        { title: 'Dark theme', text: 'Every component follows the dark theme of the app. Switch it with the dark prop of the app component; colors come from CSS variables, which you can copy, customize and import before the library stylesheet to match your brand.' },
        { title: 'Accessibility', text: 'Popovers, dropdowns, menus and pickers support the keyboard: arrows move between options, Enter selects, Escape closes and the focus returns to where it came from. ARIA roles and attributes are set for screen readers.' }
      ]
    }
  },
  methods: {
    toggle (title) {
      this.expanded = this.expanded === title ? null : title
    }
  }
}
</script>
