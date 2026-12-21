<bc-async-form :form-data="validation">
  <bc-color-picker
    v-model:value="validation.brand"
    name="brand"
    :labels="{ open: 'Brand color' }"
    hint="Brand color, for links and headings"
    :rules="['required']"
    :swatches="swatches"
    block />
  <bc-color-picker
    v-model:value="validation.button"
    name="button"
    :labels="{ open: 'Button color' }"
    hint="Button color, under white text"
    :rules="buttonRules"
    :formats="['hex']"
    :alpha="false"
    :swatches="swatches"
    block />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
// the contrast of white text on a hex color (#rgb or #rrggbb, alpha ignored), as WCAG computes it
const whiteContrast = value => {
  const hex = value.replace('#', '')
  const full = hex.length < 6 ? hex.split('').map(digit => digit + digit).join('') : hex
  const [r, g, b] = [0, 2, 4]
    .map(index => parseInt(full.slice(index, index + 2), 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

export default {
  data () {
    return {
      validation: { brand: '', button: '' },
      swatches: ['#ffeb3b', '#8bc34a', '#03a9f4', '#1565c0', '#c62828', '#4a148c'],
      buttonRules: [
        { required: true, message: 'Choose a button color' },
        value => whiteContrast(value) >= 4.5 || 'Too light for white text: choose a darker color'
      ]
    }
  }
}
</script>
