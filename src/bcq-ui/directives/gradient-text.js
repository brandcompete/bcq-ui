const setGradientText = (el, binding) => {
  const props = binding.value
  if (props) {
    el.style.backgroundImage = `linear-gradient(${(props.tilt || 45) + 'deg'}, ${props.colors.join(',')})`
    el.style['-webkit-background-clip'] = 'text'
    el.style['-webkit-text-fill-color'] = 'transparent'
    el.style['background-clip'] = 'text'
    el.style['text-fill-color'] = 'transparent'
  }
}

const GradientText = {
  mounted: setGradientText,
  // a changed value (colors, tilt) restyles the text
  updated (el, binding) {
    if (JSON.stringify(binding.value) !== JSON.stringify(binding.oldValue)) {
      setGradientText(el, binding)
    }
  }
}

export default GradientText
