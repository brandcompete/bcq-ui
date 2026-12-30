// the screen sizes of the grid (the breakpoints are in styles/grid.css), shared by bc-grid and bc-grid-col
export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl']

// one value for every screen size, or an object with a value per size ({ xs: 12, md: 6 })
export const isObject = value => value !== null && typeof value === 'object'

const isUnset = value => value === undefined || value === null

export const inRange = value => value !== '' && value >= 0 && value <= 12

export const isSpan = value => value === 'auto' || inRange(value)

export const isOrder = value => ['first', 'last'].includes(value) || inRange(value)

// for prop validators: every value is valid, and the keys of an object are screen sizes
export const isPerSize = (value, isValid) => {
  if (!isObject(value)) {
    return isValid(value)
  }
  return Object.keys(value).every(size => SIZES.includes(size) && (isUnset(value[size]) || isValid(value[size])))
}

// { md: 2 } -> ['md:col-offset-2'], for the responsive classes of grid.css
export const sizeClasses = (values, name) => {
  return SIZES.filter(size => !isUnset(values[size])).map(size => `${size}:${name}-${values[size]}`)
}
