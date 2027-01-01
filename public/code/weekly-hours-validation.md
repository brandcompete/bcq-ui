<bc-async-form :form-data="validation">
  <bc-weekly-hours v-model:value="validation.hours" name="hours" label="Opening hours" :rules="hoursRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { hours: {} },
      hoursRules: [
        { required: true, message: 'Open on at least one day' },
        // the hours by weekday, null with every day closed
        hours => !hours || !hours.sunday.length || 'Sunday must stay closed'
      ]
    }
  }
}
</script>
