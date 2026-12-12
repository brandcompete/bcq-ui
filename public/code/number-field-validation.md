<bc-async-form :form-data="validation">
  <!-- the min prop stops the buttons and keys at 0; the min rule shows a message below 18 -->
  <bc-number-field
    v-model:value="validation.age"
    name="age"
    label="Age"
    :min="0"
    :max="130"
    :rules="ageRules" />
  <bc-number-field
    v-model:value="validation.seats"
    name="seats"
    label="Seats"
    hint="Sold in tables of 4"
    controls="split"
    x-align="center"
    :step="4"
    :min="0"
    :rules="seatsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { age: null, seats: null },
      ageRules: [
        'required',
        { min: 18, message: 'You must be 18 or older' }
      ],
      seatsRules: [
        { required: true, message: 'How many seats?' },
        value => value % 4 === 0 || 'Tables have 4 seats: choose a multiple of 4'
      ]
    }
  }
}
</script>
