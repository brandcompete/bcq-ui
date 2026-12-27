<bc-async-form :form-data="validation">
  <!-- the rules check the array of values in the target list -->
  <bc-transfer
    v-model:value="validation.permissions"
    name="permissions"
    label="Permissions"
    height="11rem"
    :items="['Read', 'Write', 'Delete', 'Invite people', 'Billing']"
    :rules="permissionsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { permissions: [] },
      // minItems lets an empty value through: required comes first
      permissionsRules: [
        { required: true, message: 'Choose the permissions' },
        { minItems: 2, message: 'Choose at least two permissions' }
      ]
    }
  }
}
</script>
