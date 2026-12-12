<bc-async-form :form-data="validation">
  <!-- free-text off: only a suggestion is kept -->
  <bc-autocomplete
    v-model:value="validation.language"
    name="language"
    label="Language"
    :items="languages"
    :free-text="false"
    :min-chars="0"
    :rules="['required']" />
  <!-- any text, but a rule function accepts only the listed frameworks -->
  <bc-autocomplete
    v-model:value="validation.framework"
    name="framework"
    label="Framework"
    :items="frameworks"
    :min-chars="0"
    :rules="frameworkRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { language: '', framework: '' },
      languages: ['JavaScript', 'TypeScript', 'Python', 'Go'],
      frameworks: ['Angular', 'Astro', 'Nuxt', 'React', 'Svelte', 'Vue'],
      frameworkRules: [
        'required',
        value => this.frameworks.includes(value) || 'Pick a framework from the list'
      ]
    }
  }
}
</script>
