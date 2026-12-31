// Photographie la planche-contact, depuis la racine du projet : node src/exercise-animations/check/planche.mjs front-raise shrug
// Tous ceux d'une migration : … planche.mjs --migration=20261230     Dossier de sortie : --sortie=planche-contact (par défaut)
// Autre angle en plus : --tour=90     Refaire les images de secours : --affiches     Se répartir le travail : 1/3, 2/3, 3/3
// Demande Playwright. Sans lui : npm run dev, puis ouvrir /src/exercise-animations/check/planche.html?ex=front-raise,shrug
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { fromMigrations } from './source.mjs'

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const part = args.find((a) => /^\d+\/\d+$/.test(a)), out = resolve(opt('sortie') ?? 'planche-contact'), per = Number(opt('lignes') ?? 6)
let slugs = args.filter((a) => !a.startsWith('--') && a !== part)
if (opt('migration')) slugs = fromMigrations(opt('migration')).map((e) => e.slug)
if (!slugs.length) slugs = readdirSync(root + 'exercises').map((f) => f.replace('.ts', '')).sort()
if (part) { const [i, n] = part.split('/').map(Number), size = Math.ceil(slugs.length / n); slugs = slugs.slice((i - 1) * size, i * size) }

let chromium
try { ({ chromium } = createRequire(import.meta.url)('playwright')) } catch { console.error('Playwright est absent : ouvre check/planche.html dans le navigateur (voir le haut de ce fichier).'); process.exit(2) }
const vite = await createServer({ configFile: false, root, logLevel: 'error', server: { port: 5300 + (part ? Number(part.split('/')[0]) : 0), hmr: false, watch: null }, cacheDir: resolve('node_modules/.vite-planche' + (part ? part.split('/')[0] : '')) })
await vite.listen()
const url = `${vite.resolvedUrls.local[0]}check/planche.html`, browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
let failed = 0
try {
  const images = Number(opt('images') ?? 6), width = Number(opt('largeur') ?? 200), page = await browser.newPage({ viewport: { width: images * width, height: 700 } })
  // une erreur de chargement arrête tout de suite, au lieu d'attendre la fin du délai
  const crash = new Promise((_, no) => page.on('pageerror', no)); crash.catch(() => {})
  if (args.includes('--affiches')) {
    await page.goto(url + '?attente'); await Promise.race([page.waitForFunction(() => window.poster), crash])
    for (const s of slugs) writeFileSync(`${root}posters/${s}.webp`, Buffer.from((await page.evaluate((x) => window.poster(x), s)).split(',')[1], 'base64'))
    console.log(`${slugs.length} images de secours refaites`)
  } else {
    mkdirSync(out, { recursive: true })
    for (let i = 0; i < slugs.length; i += per) {
      const names = slugs.slice(i, i + per), file = `${out}/planche-${part ? part.split('/')[0] + '-' : ''}${String(i / per + 1).padStart(2, '0')}.png`
      await page.goto(`${url}?${new URLSearchParams({ ex: names.join(','), images, largeur: width, tour: opt('tour') ?? '0' })}`)
      await Promise.race([page.waitForFunction(() => document.body.dataset.etat === 'prête', null, { timeout: 180000 }), crash])
      failed += Number(await page.evaluate(() => document.body.dataset.echecs))
      await page.screenshot({ path: file, fullPage: true })
      console.log(`${file} : ${names.join(', ')}`)
    }
  }
} finally { await browser.close(); await vite.close() }
process.exit(failed ? 1 : 0)
