import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { inflateSync } from 'node:zlib'
import { parseFont } from '../pdf/font.ts'
import { PdfDoc } from '../pdf/writer.ts'
import { zip } from '../pdf/zip.ts'

const font = (f) => parseFont(new Uint8Array(readFileSync(new URL(`../pdf/fonts/${f}.ttf`, import.meta.url))), f)
const text = (b) => Buffer.from(b).toString('latin1')

test('polices : lettres françaises, signes et flèche présents', () => {
  for (const f of ['inter-400', 'inter-600', 'jetbrains-mono-400']) {
    const t = font(f)
    for (const c of 'AÉàçœŒ’«»0−+%·→') assert.ok(t.glyph(c.codePointAt(0)) > 0, `${f} : ${c}`)
    assert.ok(t.width(t.glyph(65)) > 0)
  }
})
test('PDF : format, polices intégrées, table des objets exacte, texte retrouvable', async () => {
  const d = new PdfDoc({ title: 'Été', author: 'Coach' })
  const p = d.addPage(1200, 3350)
  const inter = font('inter-400')
  p.text('Ça va\u202f+5\u00a0% 漢', 10, 20, { font: inter, size: 16, color: [255, 255, 255, 1] })
  p.rect(0, 0, 10, 10, { fill: [1, 2, 3, 0.5], radius: 2 })
  const bytes = await d.save()
  const s = text(bytes)
  assert.ok(s.includes('/MediaBox [0 0 900 2512.5]') && s.includes('/FontFile2') && s.includes('/ca 0.5'))
  const start = Number(s.match(/startxref\n(\d+)/)[1])
  assert.equal(s.slice(start, start + 4), 'xref')
  s.slice(start).match(/\d{10} 00000 n/g).forEach((l, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, Number(l.slice(0, 10)))))
  // Décode le texte comme le ferait un lecteur, par la table ToUnicode.
  const streams = [...s.matchAll(/FlateDecode \/Length (\d+) >>\nstream\n/g)].map((m) => inflateSync(bytes.subarray(m.index + m[0].length, m.index + m[0].length + Number(m[1]))).toString('latin1'))
  const map = Object.fromEntries([...streams.find((x) => x.includes('beginbfchar')).matchAll(/<(\w{4})> <(\w{4})>/g)].map((m) => [m[1], String.fromCharCode(parseInt(m[2], 16))]))
  const codes = streams.find((x) => x.includes('Tj')).match(/<(\w+)> Tj/)[1].match(/.{4}/g)
  assert.equal(codes.map((c) => map[c]).join(''), 'Ça va +5 % ?')
})
test('ZIP : noms accentués et contenus intacts', async () => {
  const b = new Uint8Array(await zip([{ name: 'Rapport - Zoé.pdf', data: new TextEncoder().encode('un') }, { name: 'b.pdf', data: new TextEncoder().encode('deux') }]).arrayBuffer())
  const s = Buffer.from(b)
  assert.equal(s.readUInt32LE(b.length - 22), 0x06054b50)
  assert.equal(s.readUInt16LE(b.length - 12), 2)
  const dir = s.readUInt32LE(b.length - 6)
  assert.equal(s.readUInt32LE(dir), 0x02014b50)
  assert.equal(s.subarray(dir + 46, dir + 46 + s.readUInt16LE(dir + 28)).toString('utf8'), 'Rapport - Zoé.pdf')
})
