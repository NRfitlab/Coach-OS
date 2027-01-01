import type { Font } from './font.ts'

/**
 * Écriture d'un PDF vectoriel : formes, images JPEG et texte sélectionnable, polices intégrées.
 * Coordonnées en pixels CSS, origine en haut à gauche ; 1 px = 0,75 pt.
 */
export type Rgba = [number, number, number, number]
const PT = 0.75
const n = (x: number): string => (Math.round(x * 1000) / 1000).toString()
const hex4 = (x: number): string => x.toString(16).padStart(4, '0').toUpperCase()
const latin1 = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff)
const utf16 = (s: string): string => `<FEFF${Array.from({ length: s.length }, (_, i) => hex4(s.charCodeAt(i))).join('')}>`

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export class PdfPage {
  ops: string[] = []
  width: number
  height: number
  private doc: PdfDoc
  constructor(doc: PdfDoc, width: number, height: number) {
    this.doc = doc; this.width = width; this.height = height
  }

  private paint(fill: Rgba | null, stroke: Rgba | null, lineWidth: number, dash: number[]): string {
    const color = ([r, g, b]: Rgba): string => [r, g, b].map((c) => n(c / 255)).join(' ')
    let s = ''
    const alpha = (fill ?? stroke)?.[3] ?? 1
    if (alpha < 1) s += `/${this.doc.alpha(alpha)} gs `
    if (fill) s += `${color(fill)} rg `
    if (stroke) s += `${color(stroke)} RG ${n(lineWidth)} w 1 j 1 J [${dash.map(n).join(' ')}] 0 d `
    return s
  }

  /** Rectangle à coins arrondis ; `radius` : un rayon, ou quatre depuis le coin haut gauche, sens horaire. */
  rect(x: number, y: number, w: number, h: number, o: { fill?: Rgba | null; stroke?: Rgba | null; lineWidth?: number; dash?: number[]; radius?: number | number[] }): void {
    const [a, b, c, d] = (Array.isArray(o.radius) ? o.radius : Array(4).fill(o.radius ?? 0) as number[]).map((r) => Math.min(r, w / 2, h / 2))
    const q = (r: number): number => r * 0.4477 // distance du coin au point de contrôle
    const curve = (...v: number[]): string => `${v.map(n).join(' ')} c`
    const [R, B] = [x + w, y + h]
    const path = a + b + c + d === 0 ? `${n(x)} ${n(y)} ${n(w)} ${n(h)} re` : [
      `${n(x + a)} ${n(y)} m ${n(R - b)} ${n(y)} l`, curve(R - q(b), y, R, y + q(b), R, y + b),
      `${n(R)} ${n(B - c)} l`, curve(R, B - q(c), R - q(c), B, R - c, B),
      `${n(x + d)} ${n(B)} l`, curve(x + q(d), B, x, B - q(d), x, B - d),
      `${n(x)} ${n(y + a)} l`, curve(x, y + q(a), x + q(a), y, x + a, y), 'h',
    ].join(' ')
    const op = o.fill && o.stroke ? 'B' : o.fill ? 'f' : 'S'
    this.ops.push(`q ${this.paint(o.fill ?? null, o.stroke ?? null, o.lineWidth ?? 1, o.dash ?? [])}${path} ${op} Q`)
  }

  line(points: [number, number][], stroke: Rgba, lineWidth: number, dash: number[] = []): void {
    const path = points.map(([x, y], i) => `${n(x)} ${n(y)} ${i === 0 ? 'm' : 'l'}`).join(' ')
    this.ops.push(`q ${this.paint(null, stroke, lineWidth, dash)}${path} S Q`)
  }

  image(name: string, x: number, y: number, w: number, h: number): void {
    this.ops.push(`q ${n(w)} 0 0 ${n(-h)} ${n(x)} ${n(y + h)} cm /${name} Do Q`)
  }

  /** `y` : ligne de base. */
  text(s: string, x: number, y: number, o: { font: Font; size: number; color: Rgba; spacing?: number }): void {
    const codes = this.doc.encode(o.font, s)
    if (!codes) return
    const alpha = o.color[3] < 1 ? `/${this.doc.alpha(o.color[3])} gs ` : ''
    const color = o.color.slice(0, 3).map((c) => n(c / 255)).join(' ')
    this.ops.push(`q ${alpha}${color} rg BT /${this.doc.fontName(o.font)} ${n(o.size)} Tf ${n(o.spacing ?? 0)} Tc 1 0 0 -1 ${n(x)} ${n(y)} Tm <${codes}> Tj ET Q`)
  }
}

export class PdfDoc {
  private pages: PdfPage[] = []
  private fonts = new Map<Font, Map<number, number>>()
  private images: { bytes: Uint8Array; w: number; h: number }[] = []
  private alphas: number[] = []
  private info: { title: string; author: string }
  constructor(info: { title: string; author: string }) { this.info = info }

  addPage(width: number, height: number): PdfPage {
    const p = new PdfPage(this, width, height)
    this.pages.push(p)
    return p
  }
  addJpeg(bytes: Uint8Array, w: number, h: number): string {
    this.images.push({ bytes, w, h })
    return `I${this.images.length - 1}`
  }
  alpha(a: number): string {
    if (!this.alphas.includes(a)) this.alphas.push(a)
    return `G${this.alphas.indexOf(a)}`
  }
  fontName(f: Font): string {
    if (!this.fonts.has(f)) this.fonts.set(f, new Map())
    return `F${[...this.fonts.keys()].indexOf(f)}`
  }
  /** Glyphes en hexadécimal. Espace fine → espace insécable ; lettre absente → lettre sans accent, sinon « ? ». */
  encode(f: Font, s: string): string {
    this.fontName(f)
    const used = this.fonts.get(f)!
    let out = ''
    for (const ch of s.replace(/\u202f/g, '\u00a0')) {
      let c = ch.codePointAt(0)!
      let g = f.glyph(c)
      if (g === 0) {
        c = ch.normalize('NFD').codePointAt(0)!
        g = f.glyph(c)
      }
      if (g === 0) { c = 63; g = f.glyph(c) }
      used.set(g, c === 0xa0 ? 32 : c)
      out += hex4(g)
    }
    return out
  }

  async save(): Promise<Uint8Array> {
    const objects: (Uint8Array | null)[] = []
    const add = (body: Uint8Array | null = null): number => objects.push(body)
    const dict = (s: string): Uint8Array => latin1(s)
    const stream = async (head: string, data: Uint8Array, compress = true): Promise<Uint8Array> => {
      const body = compress ? await deflate(data) : data
      const a = latin1(`<< ${head} ${compress ? '/Filter /FlateDecode ' : ''}/Length ${body.length} >>\nstream\n`)
      const b = latin1('\nendstream')
      const out = new Uint8Array(a.length + body.length + b.length)
      out.set(a); out.set(body, a.length); out.set(b, a.length + body.length)
      return out
    }

    const catalog = add()
    const tree = add()
    const info = add(dict(`<< /Title ${utf16(this.info.title)} /Author ${utf16(this.info.author)} /Producer ${utf16('Coach OS')} >>`))

    const fontRefs: string[] = []
    for (const [f, used] of this.fonts) {
      const k = 1000 / f.unitsPerEm
      const base = `COACHO+${f.name}`
      const file = add(await stream(`/Length1 ${f.bytes.length}`, f.bytes))
      const desc = add(dict(`<< /Type /FontDescriptor /FontName /${base} /Flags 32 /FontBBox [${f.bbox.map((x) => n(x * k)).join(' ')}] /ItalicAngle 0 /Ascent ${n(f.ascent * k)} /Descent ${n(f.descent * k)} /CapHeight ${n(f.ascent * k * 0.75)} /StemV 80 /FontFile2 ${file} 0 R >>`))
      const glyphs = [...used].sort((a, b) => a[0] - b[0])
      const widths = glyphs.map(([g]) => `${g} [${n(f.width(g) * k)}]`).join(' ')
      const cid = add(dict(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${base} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /DW 0 /W [${widths}] /CIDToGIDMap /Identity >>`))
      const lines: string[] = []
      for (let i = 0; i < glyphs.length; i += 100) {
        const part = glyphs.slice(i, i + 100)
        lines.push(`${part.length} beginbfchar`, ...part.map(([g, c]) => `<${hex4(g)}> <${Array.from(String.fromCodePoint(c), (x) => x).map((x) => Array.from({ length: x.length }, (_, j) => hex4(x.charCodeAt(j))).join('')).join('')}>`), 'endbfchar')
      }
      const unicode = add(await stream('', latin1(['/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
        '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def',
        '1 begincodespacerange <0000> <FFFF> endcodespacerange', ...lines, 'endcmap CMapName currentdict /CMap defineresource pop end end'].join('\n'))))
      fontRefs.push(`/${this.fontName(f)} ${add(dict(`<< /Type /Font /Subtype /Type0 /BaseFont /${base} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${unicode} 0 R >>`))} 0 R`)
    }
    const imageRefs: string[] = []
    for (const [i, im] of this.images.entries()) {
      imageRefs.push(`/I${i} ${add(await stream(`/Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, im.bytes, false))} 0 R`)
    }
    const states = this.alphas.map((a, i) => `/G${i} << /ca ${n(a)} /CA ${n(a)} >>`)
    const resources = add(dict(`<< /Font << ${fontRefs.join(' ')} >> /XObject << ${imageRefs.join(' ')} >> /ExtGState << ${states.join(' ')} >> >>`))

    const kids: number[] = []
    for (const p of this.pages) {
      const body = add(await stream('', latin1(`${PT} 0 0 ${-PT} 0 ${n(p.height * PT)} cm\n${p.ops.join('\n')}`)))
      kids.push(add(dict(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${n(p.width * PT)} ${n(p.height * PT)}] /Resources ${resources} 0 R /Contents ${body} 0 R >>`)))
    }
    objects[tree - 1] = dict(`<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`)
    objects[catalog - 1] = dict(`<< /Type /Catalog /Pages ${tree} 0 R /Lang (fr-FR) /ViewerPreferences << /DisplayDocTitle true >> >>`)

    const parts: Uint8Array[] = [Uint8Array.from([...latin1('%PDF-1.7\n%'), 0xe2, 0xe3, 0xcf, 0xd3, 10])]
    let at = parts[0].length
    const offsets: number[] = []
    const push = (b: Uint8Array): void => { parts.push(b); at += b.length }
    objects.forEach((o, i) => {
      offsets.push(at)
      push(latin1(`${i + 1} 0 obj\n`)); push(o!); push(latin1('\nendobj\n'))
    })
    const xref = at
    push(latin1(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`))
    const out = new Uint8Array(at)
    let o = 0
    for (const p of parts) { out.set(p, o); o += p.length }
    return out
  }
}
