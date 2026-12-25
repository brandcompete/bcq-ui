/*
 * Writes the data of the docs site's About pages from the repository, so the site and GitHub always show the same:
 * - public/data/pages-md/about/code-of-conduct.md: CODE_OF_CONDUCT.md without its heading (the page has a title), its
 *   links to other sites opening in a new tab
 * - public/data/pages-md/about/license.md: LICENSE, as it is, in a text block
 * - public/data/contributors.json: the git contributors ([{ name, commits, first, last }], most commits first; names
 *   only, no e-mail addresses; a .mailmap in the root merges identities). Without git (the Docker build has no .git),
 *   the committed file is kept.
 *
 * Run: npm run bcq:about (also part of npm run build)
 */

const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

// unchanged content isn't rewritten (no needless dev-server reloads or diffs)
function writeIfChanged (file, content) {
  const target = path.join(root, file)
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) {
    fs.writeFileSync(target, content)
    console.log(`✓ ${file}`)
  }
}

// links to other sites as html, opening in a new tab (the root file stays plain markdown for GitHub)
const conduct = read('CODE_OF_CONDUCT.md').replace(/^# .*\n+/, '')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
writeIfChanged('public/data/pages-md/about/code-of-conduct.md', conduct)

const license = read('LICENSE').trim()
writeIfChanged('public/data/pages-md/about/license.md', `Becquerel UI is open source under the ${license.split('\n')[0]}: you can use, change and share it, also in commercial projects, as long as the copyright notice and this text come along.\n\n\`\`\`text\n${license}\n\`\`\`\n`)

let log = null
try {
  // %aN: the author's name after .mailmap; merges left out
  log = execFileSync('git', ['log', '--no-merges', '--format=%aN%x09%ad', '--date=short', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
} catch (e) {
  console.log('no git history: public/data/contributors.json kept')
}
if (log) {
  const people = {}
  log.trim().split('\n').filter(Boolean).forEach(line => {
    const [name, date] = line.split('\t')
    const person = people[name] || (people[name] = { name, commits: 0, first: date, last: date })
    person.commits++
    person.first = date < person.first ? date : person.first
    person.last = date > person.last ? date : person.last
  })
  const contributors = Object.values(people).sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name))
  writeIfChanged('public/data/contributors.json', `${JSON.stringify(contributors, null, 2)}\n`)
}
