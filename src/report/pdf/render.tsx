import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { ReportDocument } from '../ReportDocument'
import type { ReportModel } from '../model'
import { loadPoses } from '../poses'
import barlow from './fonts/barlow-condensed-800.ttf?url'
import inter400 from './fonts/inter-400.ttf?url'
import inter600 from './fonts/inter-600.ttf?url'
import mono from './fonts/jetbrains-mono-400.ttf?url'
import { parseFont, type Font } from './font'
import { PdfDoc, type PdfPage, type Rgba } from './writer'

/** Largeur du rapport d'exemple : 900 pt. La hauteur suit le contenu, sur une seule page. */
const WIDTH = 1200
/** Un PDF ne dépasse pas 14 400 pt de haut : au-delà (centaines de mouvements), le rapport continue sur une autre page. */
const HEIGHT = 19000
const MARGIN = 64

type Fonts = { display: Font; regular: Font; bold: Font; mono: Font }
let fonts: Promise<Fonts> | null = null
const loadFonts = (): Promise<Fonts> => {
  const get = async (url: string, name: string): Promise<Font> => {
    const res = await fetch(url)
    if (!res.ok) throw new Error('Police du rapport introuvable.')
    return parseFont(new Uint8Array(await res.arrayBuffer()), name)
  }
  fonts ??= Promise.all([get(barlow, 'BarlowCondensed-ExtraBold'), get(inter400, 'Inter-Regular'), get(inter600, 'Inter-SemiBold'), get(mono, 'JetBrainsMono-Regular')])
    .then(([display, regular, bold, m]) => ({ display, regular, bold, mono: m }))
    .catch((e: unknown) => { fonts = null; throw e })
  return fonts
}

/** Toute couleur CSS, oklab et transparence comprises, en RVB. */
const colors = new Map<string, Rgba | null>()
let pixel: CanvasRenderingContext2D | null = null
function rgba(css: string): Rgba | null {
  if (!colors.has(css)) {
    pixel ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!
    pixel.clearRect(0, 0, 1, 1)
    pixel.fillStyle = css
    pixel.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
    colors.set(css, css === 'none' || a === 0 ? null : [r, g, b, Math.round((a / 255) * 100) / 100])
  }
  return colors.get(css)!
}

/** Repousse à la page suivante tout bloc qui serait coupé. Renvoie le nombre de pages. */
function paginate(root: HTMLElement): number {
  const origin = root.getBoundingClientRect().top
  const units = [...root.querySelectorAll<HTMLElement>('[data-keep]')]
  let reached = 0 // bas du dernier bloc placé
  const box = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return { top: r.top - origin, bottom: r.bottom - origin } }
  for (let i = 0; i < units.length;) {
    // Une rangée : les blocs qui commencent à la même hauteur.
    const top = box(units[i]).top
    let end = i + 1
    while (end < units.length && Math.abs(box(units[end]).top - top) < 2) end++
    const row = units.slice(i, end)
    // Un titre reste avec ce qui le suit, même à travers plusieurs titres.
    let follow = end
    while (units[follow - 1].dataset.keep === 'next' && units[follow]) follow++
    const bottom = Math.max(...units.slice(i, follow).map((e) => box(e).bottom))
    const page = Math.floor(top / HEIGHT)
    if (bottom > (page + 1) * HEIGHT - MARGIN && top > page * HEIGHT + MARGIN + 40) {
      const frame = row[0].closest<HTMLElement>('[data-frame]')
      const first = frame?.querySelector('[data-keep]') === row[0]
      const next = (page + 1) * HEIGHT + MARGIN
      // Le cadre s'arrête sous son dernier bloc, puis reprend en haut de la page suivante.
      if (frame && !first) frame.dataset.cuts = `${frame.dataset.cuts ?? ''} ${reached + 32}`
      if (frame && first) frame.style.marginTop = `${next - box(frame).top}px`
      else for (const e of row) e.style.marginTop = `${next + (frame ? 32 : 0) - top}px`
    }
    reached = Math.max(...row.map((e) => box(e).bottom))
    i = end
  }
  const pages = Math.max(1, Math.ceil(root.scrollHeight / HEIGHT))
  if (pages > 1) root.style.minHeight = `${pages * HEIGHT}px`
  return pages
}

function draw(root: HTMLElement, pages: PdfPage[], doc: PdfDoc, f: Fonts): void {
  const origin = root.getBoundingClientRect()
  const images = new Map<string, string>()
  const at = (y: number): { page: PdfPage; dy: number } => {
    const i = Math.min(pages.length - 1, Math.max(0, Math.floor(y / HEIGHT)))
    return { page: pages[i], dy: i * HEIGHT }
  }
  const px = (s: string): number => parseFloat(s) || 0

  const shape = (e: Element, s: CSSStyleDeclaration): void => {
    const r = e.getBoundingClientRect()
    const [x, y] = [r.left - origin.left, r.top - origin.top]
    if (e instanceof SVGLineElement || e instanceof SVGCircleElement) {
      const m = e.getScreenCTM()!
      const to = (a: number, b: number): [number, number] => [m.a * a + m.e - origin.left, m.d * b + m.f - origin.top]
      const stroke = rgba(s.stroke)
      const width = px(s.strokeWidth) * m.a
      if (e instanceof SVGLineElement) {
        const a = to(e.x1.baseVal.value, e.y1.baseVal.value)
        const b = to(e.x2.baseVal.value, e.y2.baseVal.value)
        const { page, dy } = at(Math.min(a[1], b[1]))
        if (stroke) page.line([[a[0], a[1] - dy], [b[0], b[1] - dy]], stroke, width)
      } else {
        const [cx, cy] = to(e.cx.baseVal.value, e.cy.baseVal.value)
        const q = e.r.baseVal.value * m.a
        const { page, dy } = at(cy)
        page.rect(cx - q, cy - q - dy, q * 2, q * 2, { fill: rgba(s.fill), stroke, lineWidth: width, radius: q })
      }
      return
    }
    if (!(e instanceof HTMLElement) || r.width === 0 || r.height === 0) return
    if (e instanceof HTMLImageElement) {
      if (!images.has(e.src)) {
        const raw = atob(e.src.slice(e.src.indexOf(',') + 1))
        images.set(e.src, doc.addJpeg(Uint8Array.from(raw, (c) => c.charCodeAt(0)), e.naturalWidth, e.naturalHeight))
      }
      const { page, dy } = at(y)
      page.image(images.get(e.src)!, x, y - dy, r.width, r.height)
      return
    }
    const fill = e === root ? null : rgba(s.backgroundColor)
    const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => ({
      w: s[`border${k}Style`] === 'none' ? 0 : px(s[`border${k}Width`]), c: rgba(s[`border${k}Color`]), dashed: s[`border${k}Style`] === 'dashed',
    }))
    const all = sides.every((b) => b.w > 0 && b.c)
    // Un cadre qui continue sur une autre page y est redessiné entier.
    const from = at(y + 1)
    const last = at(y + r.height - 1)
    const cuts = (e.dataset.cuts ?? '').trim().split(' ').map(Number)
    for (let p = pages.indexOf(from.page), part = 0; p <= pages.indexOf(last.page); p++, part++) {
      const top = Math.max(y, p * HEIGHT + MARGIN)
      const bottom = p < pages.indexOf(last.page) ? cuts[part] || (p + 1) * HEIGHT - MARGIN : y + r.height
      const [t, h] = [(p === pages.indexOf(from.page) ? y : top) - p * HEIGHT, bottom - (p === pages.indexOf(from.page) ? y : top)]
      const w = sides[0].w
      const radius = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(px)
      if (all) {
        pages[p].rect(x + w / 2, t + w / 2, r.width - w, h - w, { fill, stroke: sides[0].c, lineWidth: w, radius: radius.map((v) => Math.max(0, v - w / 2)), dash: sides[0].dashed ? [4, 4] : [] })
        continue
      }
      if (fill) pages[p].rect(x, t, r.width, h, { fill, radius })
      const [T, R, B, L] = sides
      if (T.w && T.c) pages[p].line([[x, t + T.w / 2], [x + r.width, t + T.w / 2]], T.c, T.w)
      if (B.w && B.c) pages[p].line([[x, t + h - B.w / 2], [x + r.width, t + h - B.w / 2]], B.c, B.w)
      if (L.w && L.c) pages[p].line([[x + L.w / 2, t], [x + L.w / 2, t + h]], L.c, L.w)
      if (R.w && R.c) pages[p].line([[x + r.width - R.w / 2, t], [x + r.width - R.w / 2, t + h]], R.c, R.w)
    }
  }

  const text = (node: Text, s: CSSStyleDeclaration): void => {
    const color = rgba(s.color)
    if (!color) return
    const family = s.fontFamily
    const font = family.includes('Barlow') ? f.display : family.includes('Mono') ? f.mono : Number(s.fontWeight) >= 550 ? f.bold : f.regular
    const size = px(s.fontSize)
    const k = size / font.unitsPerEm
    const range = document.createRange()
    // Mot par mot, à la position mesurée par le navigateur. L'espace final garde le texte copiable.
    for (const m of node.data.matchAll(/[^ \n\t]+/g)) {
      range.setStart(node, m.index)
      range.setEnd(node, m.index + m[0].length)
      const r = range.getBoundingClientRect()
      if (r.width === 0) continue
      const top = r.top - origin.top
      const base = top + (r.height - (font.ascent - font.descent) * k) / 2 + font.ascent * k
      const { page, dy } = at(top)
      const word = s.textTransform === 'uppercase' ? m[0].toLocaleUpperCase('fr') : m[0]
      // Les approches de paires du navigateur : réparties sur le mot, pour retrouver sa largeur exacte.
      const glyphs = Array.from(word)
      const natural = glyphs.reduce((n, c) => n + font.width(font.glyph(c.codePointAt(0)!)) * k, 0)
      const known = glyphs.every((c) => font.glyph(c.codePointAt(0)!) !== 0)
      const spacing = known ? (r.width - natural) / glyphs.length : px(s.letterSpacing)
      page.text(`${word} `, r.left - origin.left, base - dy, { font, size, color, spacing })
    }
  }

  const walk = (e: Element): void => {
    const s = getComputedStyle(e)
    if (s.display === 'none' || s.visibility === 'hidden') return
    shape(e, s)
    for (const c of e.childNodes) {
      if (c instanceof Text) text(c, s)
      else if (c instanceof Element) walk(c)
    }
  }
  walk(root)
}

/** Rapport en PDF : même composant qu'à l'écran, mis en page à la largeur de l'exemple puis retranscrit en vectoriel. */
export async function renderPdf(model: ReportModel): Promise<Uint8Array> {
  const [f, poses] = await Promise.all([loadFonts(), loadPoses(model)])
  const host = document.createElement('div')
  host.inert = true
  host.style.cssText = `position:absolute;left:-${WIDTH * 2}px;top:0;width:${WIDTH}px;`
  document.body.append(host)
  const react = createRoot(host)
  try {
    flushSync(() => react.render(<ReportDocument model={model} poses={poses} />))
    const root = host.querySelector<HTMLElement>('[data-report]')!
    await Promise.all([
      document.fonts.load('800 16px "Barlow Condensed"'), document.fonts.load('400 16px "Inter Variable"'),
      document.fonts.load('600 16px "Inter Variable"'), document.fonts.load('400 16px "JetBrains Mono Variable"'),
      ...[...host.querySelectorAll('img')].map((i) => i.decode()),
    ])
    const count = paginate(root)
    const background = rgba(getComputedStyle(root.parentElement!).backgroundColor)
    const doc = new PdfDoc({ title: `Rapport de performance - ${model.athlete} - ${model.from} au ${model.to}`, author: 'Coach OS' })
    const height = count > 1 ? HEIGHT : Math.ceil(root.getBoundingClientRect().height)
    const pages = Array.from({ length: count }, () => {
      const p = doc.addPage(WIDTH, height)
      p.rect(0, 0, WIDTH, height, { fill: background })
      return p
    })
    draw(root, pages, doc, f)
    if (count > 1) {
      const color = rgba(getComputedStyle(root.querySelector('footer')!).color)!
      pages.forEach((p, i) => p.text(`${model.athlete} · page ${i + 1} sur ${count}`, MARGIN, HEIGHT - 24, { font: f.mono, size: 11, color }))
    }
    return await doc.save()
  } finally {
    react.unmount()
    host.remove()
  }
}
