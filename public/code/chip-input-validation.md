<bc-async-form :form-data="validation">
  <!-- the rules check the list of chips -->
  <bc-chip-input
    v-model:chips="validation.tags"
    name="tags"
    label="Tags"
    placeholder="Type a tag and press Enter"
    :rules="tagsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { tags: [] },
      tagsRules: [
        { required: true, message: 'Add at least one tag' },
        { minItems: 2 },
        { maxItems: 5 }
      ]
    }
  }
}
</script>
