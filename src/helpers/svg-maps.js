// maps for <bc-svg-map> on the docs site (the demo page and the home page): the svg-maps packages straight from the
// CDN, imported only when a map is shown; the library itself ships no map data
export const SVG_MAPS_CDN = 'https://cdn.jsdelivr.net/npm/@svg-maps'

export const WORLD_URL = `${SVG_MAPS_CDN}/world@2.0.0/index.js`

// svg-maps has no Europe package: the world map cut down to these ids, framed from Iceland to the Caucasus and from
// the North Cape to Cyprus (measured with getBBox(); Russia and Turkey reach beyond it)
export const EUROPE = {
  url: WORLD_URL,
  label: 'Map of Europe',
  viewBox: '400 195 225 172',
  ids: ['ad', 'al', 'am', 'at', 'ax', 'az', 'ba', 'be', 'bg', 'by', 'ch', 'cy', 'cz', 'de', 'dk', 'ee', 'es', 'fi', 'fo', 'fr', 'gb', 'ge', 'gg', 'gi', 'gr', 'hr', 'hu', 'ie', 'im', 'is', 'it', 'je', 'li', 'lt', 'lu', 'lv', 'mc', 'md', 'me', 'mk', 'mt', 'nl', 'no', 'pl', 'pt', 'ro', 'rs', 'ru', 'se', 'si', 'sk', 'sm', 'tr', 'ua', 'va', 'xk']
}

// a loader for the map prop: a package URL, or { url, label, viewBox, ids } for a part of a package's map
export const mapLoader = entry => {
  if (typeof entry === 'string') {
    return () => import(/* @vite-ignore */ entry)
  }
  return () => import(/* @vite-ignore */ entry.url).then(module => ({
    ...module.default,
    label: entry.label,
    viewBox: entry.viewBox,
    locations: module.default.locations.filter(location => entry.ids.includes(location.id))
  }))
}

// made-up visitor numbers for every location of a map, the same on every visit
export const madeUpVisitors = map => {
  const values = {}
  map.locations.forEach(location => {
    const seed = [...String(location.id)].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7)
    values[location.id] = 200 + (seed * 37) % 9800
  })
  return values
}

export const formatVisitors = value => `${new Intl.NumberFormat().format(value)} visitors`

// the svg-maps data is CC BY 4.0: the credit its license asks for
export const SVG_MAPS_ATTRIBUTION = {
  text: 'Map data: svg-maps by Victor Cazanave, CC BY 4.0',
  href: 'https://github.com/VictorCazanave/svg-maps'
}
