// Input from https://api.alquran.cloud/v1/quran/quran-uthmani
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const q = JSON.parse(readFileSync(process.argv[2] || 'scratch/quran.json')).data.surahs
const counts = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78,
  118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38,
  29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20,
  56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
]
assert.deepEqual(
  q.map((s) => s.ayahs.length),
  counts,
)
let number = 0
const chapters = q.map(({ number: id, name, ayahs, revelationType }, i) => {
  assert.equal(id, i + 1)
  name =
    { 3: 'آل عمران', 5: 'المائدة', 34: 'سبأ', 78: 'النبأ' }[id] ||
    name
      .replace(/[^ء-يٱ ]/g, '')
      .replace('سورة ', '')
      .replace('ٱ', 'ا')
  const verses = ayahs.map(({ number: n, numberInSurah, text, page, juz }, j) => {
    assert.equal(n, ++number)
    assert.equal(numberInSurah, j + 1)
    assert(text.trim().length > 0 && page >= 1 && page <= 604 && juz >= 1 && juz <= 30)
    return [text.trim(), page, juz]
  })
  let intro = ''
  if (id !== 1 && id !== 9) {
    const first = verses[0][0]
    intro = first.split(' ').slice(0, 4).join(' ')
    assert.equal(intro.replace('بِّ', 'بِ'), q[0].ayahs[0].text.trim())
    verses[0][0] = first.slice(intro.length + 1)
    assert.equal(intro + ' ' + verses[0][0], first)
  }
  return { id, name, meccan: revelationType === 'Meccan', intro, verses }
})
assert.equal(number, 6236)
writeFileSync('public/quran.json', JSON.stringify(chapters))
