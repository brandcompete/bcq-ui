// the inline style of a parallax layer (the background of bc-parallax and every bc-parallax-layer): its speed for the
// transform, and edges reaching past the parallax by as much as the layer can move (speed × the parallax's travel,
// --bc-parallax-travel), so it never shows a gap
export const POINTER_RANGE = 24

export const parallaxLayerStyle = (speed = 0, zIndex) => {
  const amount = Math.abs(speed)
  const side = amount * POINTER_RANGE
  return {
    '--bc-parallax-speed': speed,
    top: `calc(var(--bc-parallax-travel) * -${amount})`,
    bottom: `calc(var(--bc-parallax-travel) * -${amount})`,
    left: `-${side}px`,
    right: `-${side}px`,
    zIndex: zIndex ?? null
  }
}

// the layer's frame: back inside the layer's reach, so its content lays out against the parallax as seen
export const parallaxFrameStyle = (speed = 0) => {
  const amount = Math.abs(speed)
  return {
    top: `calc(var(--bc-parallax-travel) * ${amount})`,
    bottom: `calc(var(--bc-parallax-travel) * ${amount})`,
    left: `${amount * POINTER_RANGE}px`,
    right: `${amount * POINTER_RANGE}px`
  }
}
