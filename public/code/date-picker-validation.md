<bc-async-form :form-data="validation">
  <bc-date-picker
    v-model:value="validation.checkIn"
    name="checkIn"
    label="Check-in"
    clearable
    :rules="checkInRules" />
  <!-- range: the rules get both dates, [start, end] -->
  <bc-date-picker
    v-model:value="validation.trip"
    name="trip"
    label="Trip"
    range
    clearable
    :rules="tripRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { checkIn: null, trip: [] },
      checkInRules: [
        'required',
        // ISO dates compare as strings
        value => value >= new Date().toISOString().slice(0, 10) || 'Pick today or a later date'
      ],
      tripRules: [
        { required: true, message: 'Pick the first and the last day' },
        value => (new Date(value[1]) - new Date(value[0])) / 86400000 <= 14 || 'At most 14 nights'
      ]
    }
  }
}
</script>
