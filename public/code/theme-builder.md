import { createTheme, applyTheme, themeToCss } from '@martin.ivanov.brandcompete/bcq-ui'

// base colors: the built-in names, or custom ones (color="brand" on any component)
const theme = createTheme({
  primary: '#3366ff',
  info: { light: '#0285ff', dark: '#4c85ff' },
  brand: '#ff6a00'
}, { contrast: 4.5 })
// { '--bg-primary-solid': 'rgb(51, 102, 255)', '--text-primary-solid': 'rgb(255, 255, 255)', ... }

// at runtime, e.g. a tenant's colors from your API; returns a function that removes it again
const remove = applyTheme(theme)

// or once at startup
app.use(BcqUi, { theme: { primary: '#3366ff', brand: '#ff6a00' } })

// or at build time: paste into your copy of variables.css
console.log(themeToCss(theme))
