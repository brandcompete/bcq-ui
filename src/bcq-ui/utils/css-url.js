// an address as a CSS url("..."); quotes, backslashes and line breaks (e.g. in inline SVG data: addresses) would end it early
export const cssUrl = url => `url("${String(url).replace(/["\\\n\r\f]/g, char => `\\${char.charCodeAt(0).toString(16)} `)}")`
