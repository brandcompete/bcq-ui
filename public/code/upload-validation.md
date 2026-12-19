<bc-async-form :form-data="validation">
  <!-- the rules check the array of added files -->
  <bc-upload
    v-model:files="validation.attachments"
    name="attachments"
    label="Attach documents"
    hint="PDF or Word, two to four files"
    icon-left="paperclip"
    drop-zone
    multiple
    :mime-types="['.pdf', '.doc', '.docx']"
    :rules="attachmentsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { attachments: [] },
      // minItems and maxItems let an empty value through: required comes first
      attachmentsRules: [
        { required: true, message: 'Attach your documents' },
        { minItems: 2, message: 'Attach at least two documents' },
        { maxItems: 4, message: 'Attach at most four documents' }
      ]
    }
  }
}
</script>
