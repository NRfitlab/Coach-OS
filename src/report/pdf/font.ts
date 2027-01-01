/** Lecture d'une police TrueType : juste ce qu'il faut pour écrire du texte dans un PDF. */
export type Font = {
  bytes: Uint8Array
  name: string
  unitsPerEm: number
  ascent: number
  descent: number
  bbox: [number, number, number, number]
  /** Glyphe d'un caractère ; 0 s'il manque. */
  glyph: (codePoint: number) => number
  width: (glyph: number) => number
}

export function parseFont(bytes: Uint8Array, name: string): Font {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const tables = new Map<string, number>()
  for (let i = 0; i < v.getUint16(4); i++) {
    const at = 12 + i * 16
    tables.set(String.fromCharCode(...bytes.subarray(at, at + 4)), v.getUint32(at + 8))
  }
  const table = (tag: string): number => {
    const at = tables.get(tag)
    if (at === undefined) throw new Error(`Police ${name} : table ${tag} absente.`)
    return at
  }
  const head = table('head')
  const hhea = table('hhea')
  const hmtx = table('hmtx')
  const metrics = v.getUint16(hhea + 34)

  const cmap = table('cmap')
  const map = new Map<number, number>()
  for (let i = 0; i < v.getUint16(cmap + 2); i++) {
    const at = cmap + v.getUint32(cmap + 4 + i * 8 + 4)
    if (v.getUint16(at) !== 4) continue
    const n = v.getUint16(at + 6) / 2
    for (let s = 0; s < n; s++) {
      const end = v.getUint16(at + 14 + s * 2)
      const start = v.getUint16(at + 16 + n * 2 + s * 2)
      const delta = v.getUint16(at + 16 + n * 4 + s * 2)
      const rangeAt = at + 16 + n * 6 + s * 2
      const offset = v.getUint16(rangeAt)
      for (let c = start; c <= end && c !== 0xffff; c++) {
        const g = offset === 0 ? c + delta : v.getUint16(rangeAt + offset + (c - start) * 2)
        if (g !== 0) map.set(c, offset === 0 ? g & 0xffff : (g + delta) & 0xffff)
      }
    }
  }
  return {
    bytes, name,
    unitsPerEm: v.getUint16(head + 18),
    bbox: [v.getInt16(head + 36), v.getInt16(head + 38), v.getInt16(head + 40), v.getInt16(head + 42)],
    ascent: v.getInt16(hhea + 4),
    descent: v.getInt16(hhea + 6),
    glyph: (c) => map.get(c) ?? 0,
    width: (g) => v.getUint16(hmtx + Math.min(g, metrics - 1) * 4),
  }
}
