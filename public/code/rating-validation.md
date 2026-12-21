<bc-async-form :form-data="validation">
  <bc-rating
    v-model:value="validation.service"
    name="service"
    label="Service"
    no-rating
    :rules="['required']" />
  <bc-rating
    v-model:value="validation.food"
    name="food"
    label="Food"
    hint="At least three stars"
    half-increments
    :rules="foodRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { service: 0, food: 0 },
      foodRules: [
        { required: true, message: 'Rate the food' },
        value => value >= 3 || 'At least three stars, please'
      ]
    }
  }
}
</script>
