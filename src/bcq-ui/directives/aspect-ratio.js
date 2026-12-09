const setAspectRatio = (el, binding) => {
  el.style.aspectRatio = binding && binding.value ? binding.value : ''
}

const AspectRatio = {
  mounted: setAspectRatio,
  updated: setAspectRatio
}

export default AspectRatio
