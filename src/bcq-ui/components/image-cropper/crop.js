// the geometry behind bc-image-cropper, free of the DOM: the frame stands still, the image moves under it.
// view: { width, height } the image's own size, { rotation, flipped } mirrored first, then turned clockwise,
// { x, y } the point of the image under the middle of the frame, in image pixels,
// zoom: 1 is the smallest scale at which the turned image still covers the frame

const radians = degrees => degrees * Math.PI / 180

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// -180 < angle <= 180
export const normalizeAngle = angle => {
  const rest = ((angle % 360) + 360) % 360
  return rest > 180 ? rest - 360 : rest
}

// a direction on the screen -> the same one in the image (not scaled)
export function toImage ({ x, y }, { rotation, flipped }) {
  const angle = radians(-rotation)
  const turnedX = x * Math.cos(angle) - y * Math.sin(angle)
  const turnedY = x * Math.sin(angle) + y * Math.cos(angle)
  return { x: flipped ? -turnedX : turnedX, y: turnedY }
}

export function toScreen ({ x, y }, { rotation, flipped }) {
  const angle = radians(rotation)
  const mirrored = flipped ? -x : x
  return { x: mirrored * Math.cos(angle) - y * Math.sin(angle), y: mirrored * Math.sin(angle) + y * Math.cos(angle) }
}

// the size of the box around a rectangle once it is turned
export function turnedSize ({ width, height }, rotation) {
  const cos = Math.abs(Math.cos(radians(rotation)))
  const sin = Math.abs(Math.sin(radians(rotation)))
  return { width: width * cos + height * sin, height: width * sin + height * cos }
}

// screen pixels per image pixel at zoom 1
export function coverScale (image, frame, rotation) {
  const box = turnedSize(frame, rotation)
  return Math.max(box.width / image.width, box.height / image.height)
}

// the middle kept where the whole frame lies on the image
export function clampCenter (center, image, frame, rotation, scale) {
  const box = turnedSize(frame, rotation)
  const marginX = Math.min(image.width, box.width / scale) / 2
  const marginY = Math.min(image.height, box.height / scale) / 2
  return {
    x: clamp(center.x, marginX, image.width - marginX),
    y: clamp(center.y, marginY, image.height - marginY)
  }
}

// what is cut out, in pixels of the mirrored and turned image (as sharp and others count: flop, rotate, extract)
export function toCrop (center, image, frame, scale, { rotation, flipped }) {
  const box = turnedSize(image, rotation)
  const middle = toScreen({ x: center.x - image.width / 2, y: center.y - image.height / 2 }, { rotation, flipped })
  const width = frame.width / scale
  const height = frame.height / scale
  return {
    x: Math.max(0, Math.round(middle.x + box.width / 2 - width / 2)),
    y: Math.max(0, Math.round(middle.y + box.height / 2 - height / 2)),
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
    rotation: normalizeAngle(rotation),
    flipped
  }
}

// the way back: the point of the image in the middle of a crop
export function centerOfCrop (crop, image) {
  const box = turnedSize(image, crop.rotation || 0)
  const middle = toImage({
    x: crop.x + crop.width / 2 - box.width / 2,
    y: crop.y + crop.height / 2 - box.height / 2
  }, { rotation: crop.rotation || 0, flipped: Boolean(crop.flipped) })
  return { x: middle.x + image.width / 2, y: middle.y + image.height / 2 }
}

// the largest frame of a ratio (width / height) in a space
export function fitFrame (ratio, space) {
  const width = Math.min(space.width, space.height * ratio)
  return { width, height: width / ratio }
}
