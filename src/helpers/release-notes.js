// the release notes (public/data/components-md/CHANGELOG.md) as data: one entry per "## [version] - date" section,
// with its bullets as items; shared by the release notes page and the home page

// "bc-chip-group: ..." -> title "bc-chip-group"; only a short prefix without parentheses counts, so a colon inside a sentence doesn't
const TITLE_PATTERN = /^([^:()]{1,48}):\s+([\s\S]+)$/

// "## [3.35.0] - 2026-12-24"
const HEADING_PATTERN = /^\[([^\]]+)\]\s*-\s*(\S+)/

export function parseReleaseNotes (markdown = '') {
  return markdown.split(/^## /m).slice(1).map(section => {
    const [heading, ...body] = section.split('\n')
    const match = heading.match(HEADING_PATTERN)
    const items = []
    const intro = []
    // markdown comments ("[//]: # (...)") are notes for whoever edits the file
    body.filter(line => !line.startsWith('[//]: #')).forEach(line => {
      if (line.startsWith('* ')) {
        items.push(line.slice(2))
      } else if (line.trim() && items.length && /^\s/.test(line)) {
        // an indented line continues the bullet above it
        items[items.length - 1] += ` ${line.trim()}`
      } else if (line.trim()) {
        intro.push(line.trim())
      }
    })
    return {
      version: match ? match[1] : heading.trim(),
      date: match ? match[2] : '',
      intro: intro.join(' '),
      items: items.map(item => {
        const title = item.match(TITLE_PATTERN)
        return title ? { title: title[1].trim(), text: title[2].trim() } : { title: null, text: item.trim() }
      })
    }
  })
}

// public/data/release-notes.json, or the changelog parsed here when the json isn't there (a dev server started before
// the file existed serves its html fallback page instead); http is the app's axios instance (this.$http)
export function loadReleaseNotes (http, query = '') {
  return http(`/data/release-notes.json?${query}`).then(response => {
    if (Array.isArray(response.data)) {
      return response.data
    }
    throw new Error('release-notes.json is not a list of releases')
  }).catch(() => {
    return http(`/data/components-md/CHANGELOG.md?${query}`).then(response => parseReleaseNotes(String(response.data)))
  })
}

// "3.35.0" -> { major: 3, minor: 35, patch: 0 }
export function parseVersion (version = '') {
  const [major, minor, patch] = version.split('.').map(part => parseInt(part, 10) || 0)
  return { major, minor, patch }
}
