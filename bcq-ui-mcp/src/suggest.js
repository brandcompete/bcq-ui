// "did you mean": the closest names to a misspelled or invented one

// the number of single-character edits between two strings
export function distance (a, b) {
  const row = Array.from({ length: b.length + 1 }, (value, index) => index)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]
}

// the candidates close to a name, closest first: within a third of its length in edits, or containing it / contained
// in it (icon -> icon-left, text-color -> color)
export function suggest (name, candidates, limit = 3) {
  const limitDistance = Math.max(2, Math.floor(name.length / 3))
  return [...new Set(candidates)]
    .map(candidate => {
      const edits = distance(name, candidate)
      const related = name.length > 2 && candidate.length > 2 && (candidate.includes(name) || name.includes(candidate))
      return { candidate, score: edits <= limitDistance ? edits : related ? limitDistance + 1 : Infinity }
    })
    .filter(item => item.score !== Infinity)
    .sort((a, b) => a.score - b.score || a.candidate.localeCompare(b.candidate))
    .slice(0, limit)
    .map(item => item.candidate)
}

// "did you mean x, y or z?", empty without suggestions
export function didYouMean (names) {
  if (!names.length) {
    return ''
  }
  const quoted = names.map(name => `\`${name}\``)
  return ` Did you mean ${quoted.length > 1 ? `${quoted.slice(0, -1).join(', ')} or ${quoted[quoted.length - 1]}` : quoted[0]}?`
}
