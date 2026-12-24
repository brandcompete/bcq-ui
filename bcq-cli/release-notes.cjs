/*
 * Parses the release notes (public/data/components-md/CHANGELOG.md) into public/data/release-notes.json, one entry
 * per version ({ version, date, intro, items: [{ title, text }] }, see src/helpers/release-notes.js), for the
 * release notes page and anyone reading the docs site's data, and into public/changelog.rss, an RSS 2.0 feed of the
 * newest versions for feed readers (component names linked to their pages, like on the release notes page).
 *
 * Run: npm run bcq:release-notes (also part of npm run build; the dev server rewrites it whenever the changelog changes)
 */

const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

const root = path.resolve(__dirname, '..')
const source = path.join(root, 'public/data/components-md/CHANGELOG.md')
const target = path.join(root, 'public/data/release-notes.json')
const feedTarget = path.join(root, 'public/changelog.rss')
const parser = path.join(root, 'src/helpers/release-notes.js')
const links = path.join(root, 'src/helpers/changelog-links.js')
const packageJson = require('../package.json')
const HOSTNAME = packageJson.hostname.replace(/\/$/, '')
const RELEASE_NOTES_URL = `${HOSTNAME}/getting-started/release-notes/`
const FEED_URL = `${HOSTNAME}/changelog.rss`
// feed readers only show the newest entries; the release notes page has them all
const FEED_SIZE = 20

const escapeXml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// unchanged content isn't rewritten, so the dev server's file watcher doesn't loop
function writeIfChanged (file, content) {
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) {
    fs.writeFileSync(file, content)
  }
}

// the anchor of a version on the release notes page (headingId() there)
const releaseUrl = release => `${RELEASE_NOTES_URL}#release-${release.version.replace(/\W/g, '-')}`

// RFC 822 dates; a release has only a day, so noon UTC
const rfc822 = date => new Date(`${date}T12:00:00Z`).toUTCString()

function feed (releases, marked, linkComponentNames) {
  const paths = require('../sitemap.json')
  // root-relative page links of linkComponentNames() made absolute, with the site's trailing slash
  const toHtml = markdown => linkComponentNames(marked.parseInline(markdown), paths).replace(/href="(\/[^"]*?)\/?" v-link/g, (match, url) => `href="${HOSTNAME}${url}/"`)
  const items = releases.slice(0, FEED_SIZE).map(release => {
    const intro = release.intro ? `<p>${toHtml(release.intro)}</p>` : ''
    const list = release.items.length ? `<ul>${release.items.map(item => `<li>${toHtml(item.title ? `**${item.title}**: ${item.text}` : item.text)}</li>`).join('')}</ul>` : ''
    return [
      '    <item>',
      `      <title>Becquerel UI ${escapeXml(release.version)}</title>`,
      `      <link>${escapeXml(releaseUrl(release))}</link>`,
      `      <guid isPermaLink="false">bcq-ui-${escapeXml(release.version)}</guid>`,
      release.date ? `      <pubDate>${rfc822(release.date)}</pubDate>` : null,
      `      <description><![CDATA[${(intro + list).replace(/]]>/g, ']]]]><![CDATA[>')}]]></description>`,
      '    </item>'
    ].filter(line => line !== null).join('\n')
  })
  const newest = releases.find(release => release.date)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Becquerel UI release notes</title>',
    `    <link>${RELEASE_NOTES_URL}</link>`,
    `    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />`,
    '    <description>New versions of Becquerel UI, the Vue 3 component library: new components, props and changes.</description>',
    '    <language>en-us</language>',
    newest ? `    <lastBuildDate>${rfc822(newest.date)}</lastBuildDate>` : null,
    ...items,
    '  </channel>',
    '</rss>',
    ''
  ].filter(line => line !== null).join('\n')
}

function writeReleaseNotes () {
  return Promise.all([
    import(pathToFileURL(parser).href),
    import(pathToFileURL(links).href),
    import('marked')
  ]).then(([{ parseReleaseNotes }, { linkComponentNames }, { marked }]) => {
    const releases = parseReleaseNotes(fs.readFileSync(source, 'utf8'))
    writeIfChanged(target, `${JSON.stringify(releases, null, 2)}\n`)
    writeIfChanged(feedTarget, feed(releases, marked, linkComponentNames))
    return releases
  })
}

module.exports = {
  source,
  writeReleaseNotes
}

if (require.main === module) {
  writeReleaseNotes().then(releases => {
    console.log(`✓ ${path.relative(root, target)}: ${releases.length} versions from ${path.relative(root, source)}`)
    console.log(`✓ ${path.relative(root, feedTarget)}: the newest ${Math.min(releases.length, FEED_SIZE)} versions`)
  }).catch(error => {
    console.error(error)
    process.exit(1)
  })
}
