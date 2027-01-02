/*
 * Writes the data of the docs site's About pages from the repository, so the site and GitHub always show the same:
 * - public/data/pages-md/about/code-of-conduct.md: CODE_OF_CONDUCT.md without its heading (the page has a title), its
 *   links to other sites opening in a new tab
 * - public/data/pages-md/about/security.md: SECURITY.md, the same way
 * - public/data/pages-md/about/license.md: LICENSE, as it is, in a text block
 * - public/data/contributors.json: the git contributors ([{ name, commits, first, last, logins, days }], most commits first;
 *   days holds the commits per day, { 'YYYY-MM-DD': count }, for the page's heatmaps;
 *   names and github logins only, no e-mail addresses; a .mailmap in the root merges identities and gives real names).
 *   The logins (a person can have several accounts, one per e-mail address they committed with; the one with the most
 *   commits first) come from github noreply addresses or github's api (the author of the address's latest commit); the
 *   contributors page adds avatars, profile links and current counts from github in the browser. Without git (the
 *   Docker build has no .git), the committed file is kept.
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
const toPage = markdown => markdown.replace(/^# .*\n+/, '')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
writeIfChanged('public/data/pages-md/about/code-of-conduct.md', toPage(read('CODE_OF_CONDUCT.md')))
writeIfChanged('public/data/pages-md/about/security.md', toPage(read('SECURITY.md')))

const license = read('LICENSE').trim()
writeIfChanged('public/data/pages-md/about/license.md', `Becquerel UI is open source under the ${license.split('\n')[0]}: you can use, change and share it, also in commercial projects, as long as the copyright notice and this text come along.\n\n\`\`\`text\n${license}\n\`\`\`\n`)

// the github repository (owner/name) from package.json, for the contributors' logins
const REPOSITORY = (require('../package.json').repository.url.match(/github\.com[/:]([^/]+\/[^/.]+)/) || [])[1]
// github's address for commits made on its website or with a hidden e-mail address: [id+]login@users.noreply.github.com
const NOREPLY = /^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i
const CONTRIBUTORS_FILE = 'public/data/contributors.json'

// the login of a commit's author on github (the e-mail address it was made with is linked to an account), or null
function githubLogin (sha) {
  if (!REPOSITORY || typeof fetch !== 'function') {
    return Promise.resolve(null)
  }
  return fetch(`https://api.github.com/repos/${REPOSITORY}/commits/${sha}`, {
    headers: { accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(10000)
  }).then(response => response.ok ? response.json() : null).then(data => (data && data.author && data.author.login) || null).catch(() => null)
}

let log = null
try {
  // %aN: the author's name after .mailmap; %ae and %H only to find the github login, never written out; merges left out
  log = execFileSync('git', ['log', '--no-merges', '--format=%aN%x09%ad%x09%ae%x09%H', '--date=short', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
} catch (e) {
  console.log('no git history: ' + CONTRIBUTORS_FILE + ' kept')
}
if (log) {
  const people = {}
  // newest commit first: an address's first line is its latest commit
  log.trim().split('\n').filter(Boolean).forEach(line => {
    const [name, date, email, sha] = line.split('\t')
    const person = people[name] || (people[name] = { name, commits: 0, first: date, last: date, emails: {}, days: {} })
    person.commits++
    person.days[date] = (person.days[date] || 0) + 1
    person.first = date < person.first ? date : person.first
    person.last = date > person.last ? date : person.last
    // each address can belong to another github account
    const address = person.emails[email] || (person.emails[email] = { commits: 0, sha, login: (email.match(NOREPLY) || [])[1] || null })
    address.commits++
  })
  // the logins found before, when github doesn't answer now (offline, rate limit)
  let previous = []
  try {
    previous = JSON.parse(read(CONTRIBUTORS_FILE))
  } catch (e) {}
  const known = name => (previous.find(item => item.name === name) || {}).logins || []
  const list = Object.values(people)
  const findLogins = person => {
    const addresses = Object.values(person.emails).sort((a, b) => b.commits - a.commits)
    return Promise.all(addresses.map(address => address.login || githubLogin(address.sha))).then(found => {
      // an address github didn't answer for: the logins known before stay
      const logins = found.includes(null) ? [...found, ...known(person.name)] : found
      return [...new Set(logins.filter(Boolean))]
    })
  }
  Promise.all(list.map(findLogins)).then(logins => {
    const contributors = list.map((person, index) => {
      const item = { name: person.name, commits: person.commits, first: person.first, last: person.last }
      if (logins[index].length) {
        item.logins = logins[index]
      }
      // oldest day first
      item.days = Object.fromEntries(Object.entries(person.days).sort(([a], [b]) => a.localeCompare(b)))
      return item
    }).sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name))
    writeIfChanged(CONTRIBUTORS_FILE, `${JSON.stringify(contributors, null, 2)}\n`)
  })
}
