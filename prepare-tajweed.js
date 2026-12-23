// Optional regeneration from the two unzipped QUL exports (see README).
import { readFileSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import assert from 'node:assert/strict'
const words = Object.values(JSON.parse(readFileSync(process.argv[2]))).sort((a, b) => a.id - b.id)
const db = new DatabaseSync(process.argv[3], { readOnly: true })
const sheets = JSON.parse(readFileSync('dist/madina.json'))
const keys = [
  null,
  ...JSON.parse(readFileSync('dist/quran.json')).flatMap((c) =>
    c.verses.map((_, i) => c.id + ':' + (i + 1)),
  ),
]
const lengths = []
let next,
  id = 1
for (const row of db.prepare('SELECT * FROM pages ORDER BY page_number,line_number').iterate()) {
  const {
    page_number: page,
    line_number: line,
    line_type: type,
    first_word_id: start,
    last_word_id: end,
  } = row
  if (line === 1) {
    next = 0xfc41
    lengths.push([])
  }
  if (type !== 'ayah') continue
  assert.equal(start, id)
  const runs = []
  for (; id <= end; id++) {
    const word = words[id - 1]
    assert.equal(word.id, id)
    const key = word.surah + ':' + word.ayah
    if (runs.at(-1)?.key !== key) runs.push({ key, length: 0 })
    for (const ch of word.text) {
      assert.equal(ch.codePointAt(0), next++)
      runs.at(-1).length++
    }
  }
  assert.deepEqual(
    runs.map((r) => r.key),
    sheets[page - 1].lines[line - 1].map(([n]) => keys[n]),
  )
  lengths[page - 1].push(...runs.map((r) => r.length))
}
assert.equal(id, words.length + 1)
assert.equal(lengths.length, 604)
writeFileSync(
  'tajweed-layout.json',
  '[\n' + lengths.map((row) => JSON.stringify(row)).join(',\n') + '\n]\n',
)
