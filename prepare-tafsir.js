// Source https://api.alquran.cloud/v1/quran/ar.muyassar
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const chapters = JSON.parse(readFileSync('public/quran.json'))
const data = JSON.parse(readFileSync(process.argv[2] || 'scratch/media/tafsir.json')).data
assert.equal(data.edition.identifier, 'ar.muyassar')
assert.equal(data.surahs.length, 114)
let n = 0
const meanings = data.surahs.flatMap((s, i) => {
  assert.equal(s.number, i + 1)
  assert.equal(s.ayahs.length, chapters[i].verses.length)
  return s.ayahs.map((v) => {
    assert.equal(v.number, ++n)
    assert(v.text?.trim().length > 0)
    return v.text
  })
})
assert.equal(n, 6236)
writeFileSync('public/muyassar.json', JSON.stringify(meanings))
