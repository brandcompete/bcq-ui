<bc-async-form :form-data="validation">
  <bc-time-picker
    v-model:value="validation.meeting"
    name="meeting"
    label="Meeting"
    clearable
    :rules="meetingRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { meeting: null },
      meetingRules: [
        'required',
        // 'HH:mm' strings compare as strings
        value => (value >= '09:00' && value <= '17:00') || 'Pick a time between 09:00 and 17:00'
      ]
    }
  }
}
</script>
