// QCF4 provides a page-specific sequence of precomposed calligraphic glyphs.
// Keep verse boundaries independent of the glyphs so bookmarks remain stable.
import { readFileSync, writeFileSync, cpSync } from 'node:fs'
import { openSync } from 'fontkit'
import assert from 'node:assert/strict'
const root = 'node_modules/quran-qcf4'
// Render the three Basmala variants once, independently of the browser's font rasterizer.
const openingFont = openSync(root + '/fonts-woff2/QCF4_Hafs_01_W.woff2')
const invocations = {}
function openingArt(word) {
  assert.equal(word.char, String.fromCodePoint(word.code))
  const glyph = openingFont.glyphForCodePoint(word.code)
  assert(glyph.id > 0)
  const { minX, minY, maxX, maxY } = glyph.bbox
  // Font outlines have an upward y-axis. Leave space for the heavier reading weight.
  const pad = 36
  const width = maxX - minX + 2 * pad
  const height = maxY - minY + 2 * pad
  return {
    path: glyph.path.toSVG(),
    viewBox: [minX - pad, -maxY - pad, width, height].join(' '),
    em: width / openingFont.unitsPerEm,
  }
}
const q = JSON.parse(readFileSync('public/quran.json'))
const verses = q.flatMap((c) => c.verses.map((v, i) => ({ key: c.id + ':' + (i + 1), v })))
let current = 0,
  titles = 0,
  basmalas = 0
// QUL V4 uses contiguous codes starting at FC41, with multiple codes for some words.
const layout = JSON.parse(readFileSync('tajweed-layout.json'))
const pages = []
for (let page = 1; page <= 604; page++) {
  const src = JSON.parse(readFileSync(root + '/pages/' + String(page).padStart(3, '0') + '.json'))
  assert.equal(page, src.page)
  assert.equal(src.lines.length, page <= 2 ? 8 : 15)
  const start = current + 1
  const lines = src.lines.map(({ words, line }, i) => {
    assert.equal(line, i + 1)
    const first = words[0]
    if (first.type === 'surah_header') {
      assert.equal(words.length, 1)
      assert.equal(first.sura, ++titles)
      assert.equal(first.code, 0xf100 + titles - 1)
      return { title: titles }
    }
    if (first.type === 'bismillah') {
      assert.equal(words.length, 1)
      assert.equal(first.font, 'QCF4_Hafs_01')
      assert(![1, 9].includes(titles))
      invocations[first.char] ??= openingArt(first)
      basmalas++
      return { intro: first.char }
    }
    const segments = []
    for (const word of words) {
      assert.equal(word.verse_key, verses[current].key, 'Out-of-order glyph on page ' + page)
      assert.equal(word.font, src.font)
      assert.equal(word.char, String.fromCodePoint(word.code))
      if (segments.at(-1)?.[0] !== current + 1) segments.push([current + 1, ''])
      segments.at(-1)[1] += word.char
      if (word.type === 'end') {
        verses[current].v[1] = page
        current++
      }
    }
    return segments
  })
  assert.equal(lines.at(-1).at(-1)[0], current)
  let code = 0xfc41,
    segment = 0
  for (const line of lines.filter(Array.isArray)) {
    for (const run of line) {
      const count = layout[page - 1][segment++]
      assert(Number.isInteger(count) && count > 0)
      run.push(Array.from({ length: count }, () => String.fromCodePoint(code++)).join(''))
    }
  }
  assert.equal(segment, layout[page - 1].length)
  pages.push({ start, end: current, font: src.font.slice(-2), lines })
}
assert.equal(current, 6236)
assert.equal(titles, 114)
assert.equal(basmalas, 112)
writeFileSync('dist/quran.json', JSON.stringify(q))
writeFileSync('dist/madina.json', JSON.stringify(pages))
cpSync(root + '/fonts-woff2', 'dist/madina', { recursive: true })
writeFileSync('dist/madina/basmala.json', JSON.stringify(invocations))
cpSync('node_modules/@tlawat/mushaf-fonts-qpc-v4-tajweed/fonts', 'dist/madina/tajweed', {
  recursive: true,
})
console.log('Madina QCF4 ·', pages.length, 'pages ·', current, 'ayat')
