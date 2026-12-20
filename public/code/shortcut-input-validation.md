<bc-async-form :form-data="validation">
  <bc-shortcut-input
    v-model:value="validation.search"
    name="search"
    label="Search"
    :rules="['required']"
    block />
  <bc-shortcut-input
    v-model:value="validation.save"
    name="save"
    label="Save"
    hint="Ctrl/⌘ + S is taken"
    :rules="saveRules"
    require-modifier
    block />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { search: null, save: null },
      saveRules: [
        { required: true, message: 'Record a shortcut for saving' },
        value => value !== 'mod+s' || 'Ctrl/⌘ + S is taken: choose another one'
      ]
    }
  }
}
</script>
