<bc-async-form :form-data="validation">
  <bc-tree-select
    v-model:value="validation.owner"
    name="owner"
    label="Owner"
    placeholder="Choose a person"
    :items="teams"
    :rules="['required']" />
  <!-- multiple: the value is an array; minItems lets an empty array through, required doesn't -->
  <bc-tree-select
    v-model:value="validation.reviewers"
    name="reviewers"
    label="Reviewers"
    placeholder="Choose reviewers"
    :items="teams"
    :rules="reviewerRules"
    multiple />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { owner: null, reviewers: [] },
      reviewerRules: [
        { required: true, message: 'Choose the reviewers' },
        { minItems: 2, message: 'Choose at least 2 reviewers' }
      ],
      teams: [{
        label: 'Engineering',
        children: [
          { label: 'Frontend', children: [{ label: 'Ana Petrova', value: 'ana' }, { label: 'Jonas Weber', value: 'jonas' }] },
          { label: 'Backend', children: [{ label: 'Priya Nair', value: 'priya' }, { label: 'Tomás García', value: 'tomas' }] }
        ]
      }, {
        label: 'Design',
        children: [{ label: 'Mei Tanaka', value: 'mei' }, { label: 'Lucas Martin', value: 'lucas' }]
      }]
    }
  }
}
</script>
