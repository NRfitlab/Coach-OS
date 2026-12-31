// Contrôle du catalogue entier, depuis la racine du projet : node src/exercise-animations/check/catalogue.mjs
// Un lot seulement : … catalogue.mjs --migration=20261230 (exercices d'une migration), ou … catalogue.mjs front-raise shrug
// Vérifie : chaque exercice de la base a son animation, son image de secours et sa place dans la démo ; elle se charge ;
// la boucle se referme ; les angles des articulations restent possibles ; aucune animation n'est le doublon d'une autre.
// Code de sortie 1 si un exercice contrôlé a un défaut. Ceux du reste du catalogue sont listés à titre d'information.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { fromMigrations, slugOf } from './source.mjs'

const SAME = 1.5, NEAR = 3 // cm : écart moyen en dessous duquel deux gestes sont un doublon, ou à regarder côte à côte
const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), prefix = args.find((a) => a.startsWith('--migration='))?.split('=')[1], names = args.filter((a) => !a.startsWith('--'))
const source = fromMigrations(), lot = prefix ? fromMigrations(prefix) : names.length ? names.map((slug) => source.find((e) => e.slug === slug) ?? { slug, name: null }) : source, watched = new Set(lot.map((e) => e.slug))
const vite = await createServer({ configFile: false, root, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true } })
const bad = [], info = [], fail = (slug, text) => (watched.has(slug) ? bad : info).push(`${slug} : ${text}`)
try {
  const { makeCatalogueCheck, distance } = await vite.ssrLoadModule('/check/catalogue.ts'), { readBody, fullBody } = await vite.ssrLoadModule('/engine/body.ts'), { LIST } = await vite.ssrLoadModule('/demo/list.ts')
  const file = readFileSync(root + 'engine/body.bin'), check = makeCatalogueCheck(fullBody(readBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))))
  const files = readdirSync(root + 'exercises').filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort(), shown = new Set(LIST.flatMap(([, l]) => l.map(slugOf))), known = new Map(source.map((e) => [e.slug, e]))

  // --- 1. rattachement : base <-> fichier <-> image <-> démo
  for (const e of source) if (!files.includes(e.slug)) fail(e.slug, `aucune animation (${e.file})`)
  for (const s of watched) if (!known.has(s)) fail(s, 'absent des migrations')
  for (const s of files) {
    if (!known.has(s)) fail(s, 'animation sans exercice dans les migrations')
    if (!existsSync(`${root}posters/${s}.webp`)) fail(s, 'image de secours absente')
    if (!shown.has(s)) fail(s, 'absent de demo/list.ts')
  }
  // --- 2. chargement, boucle, angles
  const signs = []
  for (const s of files) {
    let ex
    try { ex = (await vite.ssrLoadModule(`/exercises/${s}.ts`)).default } catch (e) { fail(s, `ne se charge pas (${e.message.split('\n')[0]})`); continue }
    try {
      if (slugOf(ex.name) !== s) fail(s, `le nom « ${ex.name} » ne mène pas à ce fichier`)
      if (known.has(s) && ex.name.replace(/’/g, "'") !== known.get(s).name.replace(/’/g, "'")) fail(s, `nom différent de la base : « ${ex.name} » / « ${known.get(s).name} »`)
      const r = check(ex)
      r.broken.forEach((t) => fail(s, t))
      if (r.keys < 3) fail(s, 'aucun mouvement')
      if (r.gap > 0.02 || r.turn > 0.5) fail(s, `la boucle ne se referme pas (${(r.gap * 10).toFixed(1)} cm, ${r.turn.toFixed(1)} degrés)`)
      for (const a of r.angles) fail(s, `angle impossible, ${a.joint} à ${a.value} degrés (à ${a.at} s)`)
      signs.push([s, r.signature])
      if (args.includes('--angles') && watched.has(s)) console.log(s, Object.entries(r.extremes).map(([k, [a, b]]) => `${k} ${Math.round(a)}..${Math.round(b)}`).join(' | '))
    } catch (e) { fail(s, `calcul impossible (${e.message.split('\n')[0]})`) }
  }
  // --- 3. doublons : mêmes trajets, au même rythme
  const close = []
  for (let i = 0; i < signs.length; i++) for (let j = i + 1; j < signs.length; j++) {
    const [a, x] = signs[i], [b, y] = signs[j], cm = distance(x, y, NEAR)
    if (cm > NEAR) continue
    const own = watched.has(b) ? b : a, other = own === b ? a : b
    if (cm < SAME && x.props === y.props && Math.abs(x.duration - y.duration) < 0.3) fail(own, `doublon de ${other} (${cm.toFixed(1)} cm d'écart moyen)`)
    else if (watched.has(own)) close.push(`${own} et ${other} : ${cm.toFixed(1)} cm d'écart moyen, ${x.props === y.props ? 'rythme différent' : 'matériel différent'}`)
  }
  if (close.length) console.log(`\nGestes voisins, à regarder côte à côte (${close.length}) :\n  ` + close.join('\n  '))
  if (info.length) console.log(`\nReste du catalogue, pour information (${info.length}) :\n  ` + info.join('\n  '))
  console.log(bad.length ? `\nÀ CORRIGER (${bad.length}) :\n  ` + bad.join('\n  ') : `\n${watched.size} exercices contrôlés (${files.length} animations au catalogue) : tous animés, chargés, bouclés, angles possibles, aucun doublon.`)
} finally { await vite.close() }
process.exit(bad.length ? 1 : 0)
