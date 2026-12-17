<bc-async-form :form-data="validation">
  <bc-date-time-picker
    v-model:value="validation.appointment"
    name="appointment"
    label="Appointment"
    clearable
    :minute-step="15"
    :rules="appointmentRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { appointment: null },
      appointmentRules: [
        'required',
        value => {
          // 'YYYY-MM-DDTHH:mm' is a local time: new Date() reads it as such
          const day = new Date(value).getDay()
          const time = value.slice(11, 16)
          return (day > 0 && day < 6 && time >= '09:00' && time <= '17:00') || 'Pick a weekday between 09:00 and 17:00'
        }
      ]
    }
  }
}
</script>
