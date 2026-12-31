// Contrôle de tous les exercices, depuis la racine du projet : node src/exercise-animations/check/run.mjs
// Un ou plusieurs exercices : … run.mjs sumo-squat seated-cable-row     Enregistrer l'état actuel : … run.mjs --accepter
// Consignes de technique passées aux exercices voisins, sans rien refuser : … run.mjs --famille
// Matériel, poignets, appuis et boucle : la liste classée par gravité, sans rien refuser : … run.mjs --anomalies
// Un exercice est refusé si un défaut dépasse la tolérance et l'écart déjà connu dans connus.json.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('..', import.meta.url)), known = here + 'connus.json'
const args = process.argv.slice(2), accept = args.includes('--accepter'), all = args.includes('--tout'), family = args.includes('--famille'), rank = args.includes('--anomalies'), part = args.find((a) => /^\d+\/\d+$/.test(a)), names = args.filter((a) => !a.startsWith('--') && a !== part)
const vite = await createServer({ configFile: false, root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true } })
let refused = 0
try {
  const { makeChecker, LIMITS } = await vite.ssrLoadModule('/check/defects.ts'), { makeMotionCheck } = await vite.ssrLoadModule('/check/motion.ts'), { makeRuleCheck } = await vite.ssrLoadModule('/check/rules.ts'), { makeTechniqueCheck, FAMILIES } = await vite.ssrLoadModule('/check/technique.ts'), { makeEquipmentCheck } = await vite.ssrLoadModule('/check/equipment.ts'), { readBody, fullBody } = await vite.ssrLoadModule('/engine/body.ts')
  const file = readFileSync(root + 'engine/body.bin'), body = fullBody(readBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))), poses = makeChecker(body), motion = makeMotionCheck(body), rules = makeRuleCheck(body), technique = makeTechniqueCheck(body), equipment = makeEquipmentCheck(body)
  const before = existsSync(known) ? JSON.parse(readFileSync(known, 'utf8')) : {}, now = {}
  let slugs = names.length ? names : readdirSync(root + 'exercises').map((f) => f.replace('.ts', ''))
  if (part) { const [i, n] = part.split('/').map(Number); slugs = slugs.filter((_, k) => k % n === i - 1) }
  const unit = (kind) => (/^à-coup/.test(kind) ? 'cm/s' : /plateforme|angle|amplitude|parallèles|coudes trop|coudes ouverts|dissymétriques|saut du bras|inclinée|poignet|bascule|qui tourne|hors de l/.test(kind) ? 'degrés' : /ordre/.test(kind) ? 'ms' : /rapide/.test(kind) ? '%' : 'cm')
  if (family) {
    // Les mêmes consignes passées aux exercices voisins : une liste à relire, sans refus.
    for (const [test, { title, slugs: near }] of Object.entries(FAMILIES)) {
      console.log(`\n${title}`)
      for (const slug of near) {
        const bad = technique((await vite.ssrLoadModule(`/exercises/${slug}.ts`)).default, slug, [test]).filter((d) => d.cm > LIMITS[d.kind])
        console.log(`  ${bad.length ? 'à revoir ' : 'conforme '} ${slug}${bad.map((d) => ` : ${d.kind}, ${d.cm} ${unit(d.kind)} (${d.part}, à ${d.at} s)`).join('')}`)
      }
    }
    slugs = []
  }
  if (rank) {
    // gravité : combien de fois la tolérance est dépassée
    const found = []
    for (const slug of slugs) {
      const ex = (await vite.ssrLoadModule(`/exercises/${slug}.ts`)).default, press = FAMILIES.stacked.slugs.includes(slug) ? technique(ex, slug, ['stacked']) : []
      for (const d of [...equipment(ex), ...press]) if (d.cm > LIMITS[d.kind]) found.push({ slug, ...d, by: d.cm / LIMITS[d.kind] })
    }
    for (const d of found.sort((a, b) => b.by - a.by)) console.log(`${d.by.toFixed(1)} fois la tolérance | ${d.slug} : ${d.kind}, ${d.cm} ${unit(d.kind)} (${d.part}, à ${d.at} s)`)
    slugs = []
  }
  for (const slug of slugs) {
    const ex = (await vite.ssrLoadModule(`/exercises/${slug}.ts`)).default
    for (const d of [...poses(ex), ...motion(ex, slug), ...rules(ex, slug), ...technique(ex, slug), ...equipment(ex)]) {
      if (d.cm <= LIMITS[d.kind]) continue
      ;(now[slug] ??= {})[d.kind] = d.cm
      const old = before[slug]?.[d.kind] ?? 0, bad = d.cm > old + 1
      if (bad) refused++
      if (bad || all) console.log(`${bad ? 'REFUSÉ' : 'connu '} ${slug} : ${d.kind}, ${d.cm} ${unit(d.kind)} (${d.part}, à ${d.at} s)`)
    }
  }
  if (accept) { writeFileSync(known, JSON.stringify(names.length || part ? { ...before, ...now } : now, null, 1) + '\n'); console.log(`${Object.keys(now).length} exercices enregistrés dans connus.json`) }
  else if (!family && !rank) console.log(refused ? `${refused} défaut(s) nouveau(x).` : `${slugs.length} exercices contrôlés, aucun défaut nouveau.`)
} finally { await vite.close() }
process.exit(refused && !accept ? 1 : 0)
