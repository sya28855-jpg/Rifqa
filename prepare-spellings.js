// Rebuild the comparison hints from https://api.alquran.cloud/v1/quran/quran-simple-clean
// Display always uses the original Uthmani text; this file only indexes spelling differences.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { plain } from './src/arabic.js'
const { data } = JSON.parse(readFileSync(process.argv[2]))
assert.equal(data.edition.identifier, 'quran-simple-clean')
const q = JSON.parse(readFileSync('public/quran.json'))
const words = (text) =>
  text
    .trim()
    .split(/\s+/)
    .filter((word) => /[ء-يٱ]/.test(plain(word)))
const hints = {}
let count = 0
for (const { id, verses, intro } of q) {
  const surah = data.surahs[id - 1]
  assert.equal(surah.number, id)
  assert.equal(surah.ayahs.length, verses.length)
  for (const [j, [text]] of verses.entries()) {
    const key = id + ':' + (j + 1)
    const ayah = surah.ayahs[j]
    assert.equal(ayah.number, ++count)
    assert.equal(ayah.numberInSurah, j + 1)
    let verse = ayah.text.trim()
    if (!j && intro) verse = verse.replace(/^بسم الله الرحمن الرحيم /, '')
    // Group words split in simple spelling to follow the printed word boundaries.
    if (key === '20:94') verse = verse.replace('يا ابن أم', 'ياابنأم')
    if (key === '72:16') verse = verse.replace('وأن لو', 'وأنلو')
    const simple = words(verse.replace(/(^| )([وف]?يا) /g, '$1$2').replace(/^ها أنتم/, 'هاأنتم'))
    const original = words(text)
    assert.equal(simple.length, original.length, key)
    original.forEach((token, i) => {
      if (plain(token) !== plain(simple[i])) (hints[key] ??= {})[i] = plain(simple[i])
    })
  }
}
assert.equal(count, 6236)
writeFileSync('src/spellings.json', JSON.stringify(hints))
