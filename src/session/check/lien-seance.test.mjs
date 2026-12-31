// Parcours « assigner une séance, ouvrir le lien » avec ses animations : npm test
// Un seul fichier : node --test src/session/check/lien-seance.test.mjs
// Les tests de navigateur demandent Playwright (npm install --no-save playwright, puis npx playwright install chromium) ; sans lui, ils sont ignorés.
// Supabase est simulé dans le navigateur : aucune requête ne part vers un vrai projet.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { fromMigrations } from '../../exercise-animations/check/source.mjs'

const API = 'http://supabase.test'
process.env.VITE_SUPABASE_URL = API
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'cle-de-test'
const root = fileURLToPath(new URL('../../..', import.meta.url))
const vite = await createServer({ root, logLevel: 'error', cacheDir: 'node_modules/.vite-test', server: { port: 5390, hmr: false, watch: null } })
await vite.listen()
after(() => vite.close())

let chromium = null
try { ({ chromium } = createRequire(import.meta.url)('playwright')) } catch { /* tests de navigateur ignorés */ }

// ---------- données fictives ----------
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const ORG = id(1), COACH = id(2), ATHLETE = id(3), WORKOUT = id(4)
const exercise = (n, name, name_fr, image_paths = []) => ({ id: id(n), name, name_fr, image_paths, load_basis: 'total', unilateral: false, movements: { slug: 'squat' } })
const SQUAT = exercise(10, 'Back squat', 'Squat arrière', ['repdb/squat.webp'])
const BENCH = exercise(11, 'Incline bench press', 'Développé incliné')
const OWN = exercise(12, 'Squat maison', null)
const PICTURED = exercise(13, 'Tirage maison', null, ['repdb/tirage.webp'])
const ROW = exercise(14, 'Row ergometer', 'Rameur')
const EXERCISES = [SQUAT, BENCH, OWN, PICTURED, ROW]
const force = { mode: 'force', sets: 3, reps: 5, load: { type: 'kg', value: 60 } }
const LINES = [SQUAT, BENCH, OWN, PICTURED, ROW].map((e, i) => ({ id: id(30 + i), exercise_id: e.id, position: i + 1, notes: null, prescription: force }))
LINES.push({ id: id(39), exercise_id: null, position: 9, notes: null, prescription: { mode: 'libre', instruction: 'Respiration calme' } })
const DAY = new Date().toISOString().slice(0, 10)
const workoutRow = () => ({
  id: WORKOUT, athlete_id: ATHLETE, organization_id: ORG, title: 'Séance test', scheduled_on: DAY, quality: 'strength', planned_minutes: 60,
  notes: null, context: 'gym', created_at: `${DAY}T08:00:00Z`, created_by: COACH,
  workout_blocks: [{ id: id(20), kind: 'straight', label: null, notes: null, params: {}, position: 1, workout_exercises: LINES }],
})
/** Snapshot tel qu'il était enregistré avant les animations (sans loadBasis ni unilateral). */
const OLD_SNAPSHOT = {
  v: 1, builtAt: '2026-11-04T10:00:00Z', workout: { title: 'Séance de novembre', scheduledOn: '2026-11-04', quality: 'strength', plannedMinutes: null }, references: [],
  blocks: [{ id: id(20), kind: 'straight', params: null, lines: LINES.map((l) => {
    const e = EXERCISES.find((x) => x.id === l.exercise_id)
    return { id: l.id, exerciseId: l.exercise_id, name: e?.name ?? null, nameFr: e?.name_fr ?? null, prescription: l.prescription }
  }) }],
}

// ---------- sans navigateur ----------
describe('association exercice et animation', () => {
  test('chaque exercice de la bibliothèque commune a son animation et son image de secours', async () => {
    const { findAnimation } = await vite.ssrLoadModule('/src/exercise-animations/catalog.ts')
    const list = fromMigrations()
    assert.ok(list.length >= 447, `${list.length} exercices lus`)
    assert.deepEqual(list.filter((e) => !findAnimation(e.name)?.poster).map((e) => e.name), [])
  })

  test('un snapshot ancien place chaque démonstration sur sa ligne', async () => {
    globalThis.window ??= { matchMedia: () => ({ matches: false }) }
    const { SnapshotSchema } = await vite.ssrLoadModule('/src/domain/snapshot.ts')
    const { SessionBlocks } = await vite.ssrLoadModule('/src/components/SessionBlocks.tsx')
    const { createElement } = await import('react')
    const { renderToStaticMarkup } = await import('react-dom/server')
    const snapshot = SnapshotSchema.parse(OLD_SNAPSHOT)
    const html = renderToStaticMarkup(createElement(SessionBlocks, { token: null, snapshot, images: {}, sets: [], states: {}, onQueued() {} }))
    const items = html.split('data-line="').slice(1)
    assert.equal(items.length, LINES.length)
    snapshot.blocks[0].lines.forEach((line, i) => {
      assert.ok(items[i].startsWith(line.id))
      const shown = items[i].match(/aria-label="([^"]+) : démonstration/)?.[1] ?? null
      assert.equal(shown, line.name, `ligne ${i + 1}`)
    })
    assert.match(html, /<fieldset disabled/)
  })
})

// ---------- avec navigateur ----------
describe('parcours dans le navigateur', { skip: chromium ? false : 'Playwright absent' }, () => {
  const site = 'http://localhost:5390/'
  const db = { assignments: [], workout: workoutRow() }
  const hash = (t) => createHash('sha256').update(t).digest('hex')
  const OLD_TOKEN = 'ancienlien-ancienlien1'
  let browser, coach, link

  /** Répond à la place de Supabase, en appliquant le même contrôle du jeton que l'Edge Function. */
  async function backend(context) {
    await context.route(`${API}/**`, async (route) => {
      const req = route.request(), url = new URL(req.url()), table = url.pathname.split('/').pop()
      const single = (req.headers().accept ?? '').includes('vnd.pgrst.object')
      const reply = (body, status = 200) => route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } })
      const rows = (list) => reply(single ? list[0] ?? null : list)
      if (req.method() === 'OPTIONS') return reply({})
      if (url.pathname.startsWith('/auth/')) {
        const user = { id: COACH, email: 'coach@demo.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: DAY }
        const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), exp = Math.floor(Date.now() / 1000) + 3600
        return reply({ access_token: `${b64({ alg: 'HS256' })}.${b64({ sub: COACH, exp })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r', user })
      }
      if (url.pathname.includes('/object/sign/')) {
        if (req.method() === 'POST') return reply(req.postDataJSON().paths.map((path) => ({ path, error: null, signedURL: `/object/sign/exercise-images/${path}?token=x` })))
        return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>' })
      }
      if (table === 'athlete-session') {
        const body = req.postDataJSON(), a = db.assignments.find((x) => x.token_hash === hash(body.token))
        if (!a) return reply({ error: 'unknown_link' }, 404)
        if (body.action === 'save') {
          const empty = { reps: null, loadKg: null, rpe: null, durationS: null, distanceM: null, note: null }
          a.sets = [...(a.sets ?? []), ...body.sets.map((s) => ({ ...empty, ...s }))]
          return reply({ ok: true })
        }
        return reply({
          assignment: { id: a.id, scheduledOn: a.scheduled_on, status: 'assigned', completedAt: null, sessionRpe: null, comment: null, expiresAt: a.token_expires_at },
          snapshot: a.snapshot, sets: a.sets ?? [],
          images: Object.fromEntries(EXERCISES.filter((e) => e.image_paths.length).map((e) => [e.id, e.image_paths.map((p) => `${API}/storage/v1/object/sign/exercise-images/${p}?token=x`)])),
        })
      }
      if (table === 'organization_members') return rows([{ role: 'coach', organization_id: ORG }])
      if (table === 'organizations') return rows([{ id: ORG, name: 'Club test' }])
      if (table === 'athletes') return rows([{ id: ATHLETE, organization_id: ORG, coach_id: COACH, full_name: 'Client Test', birth_date: null, experience: null, primary_sport: null, secondary_sports: [], level: null, status: 'active', sessions_per_week: null, available_minutes: null, availability: {}, equipment: [] }])
      if (table === 'workouts') return rows([db.workout])
      if (table === 'exercises') return rows(EXERCISES)
      if (table === 'assignments' && req.method() === 'POST') {
        const row = { id: id(100 + db.assignments.length), ...req.postDataJSON() }
        db.assignments.push(row)
        return rows([{ id: row.id }])
      }
      return rows([])
    })
  }
  async function client(url, options = {}, prepare = async () => {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options })
    await backend(context); await prepare(context)
    const page = await context.newPage(), asked = []
    page.on('request', (r) => { if (r.resourceType() === 'image') asked.push(r.url()) })
    await page.addInitScript(() => {
      window.shift = 0
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.shift += e.value }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(url)
    await page.locator('[data-line]').first().waitFor()
    return { page, context, asked }
  }
  const line = (scope, e) => scope.locator(`[data-line="${LINES.find((l) => l.exercise_id === e.id).id}"]`)
  /** Fait défiler jusqu'à la ligne et attend l'état voulu de son animation. */
  async function expectState(scope, e, state) {
    const item = line(scope, e)
    await item.evaluate((x) => x.querySelector('[data-exercise-animation], [data-exercise-substitute]').scrollIntoView({ block: 'center' }))
    await item.locator(`[data-exercise-animation="${state}"]`).waitFor({ timeout: 30_000 })
  }
  const label = (item) => item.locator('[role=img]').getAttribute('aria-label')
  async function expectSession(scope) {
    for (const e of [SQUAT, BENCH, ROW]) await expectState(scope, e, 'ready')
    assert.match(await label(line(scope, SQUAT)), /^Squat/)
    assert.match(await label(line(scope, BENCH)), /^Développé incliné/)
    assert.match(await label(line(scope, ROW)), /^Rameur/)
    await line(scope, OWN).locator('[data-exercise-substitute="neutral"]').waitFor()
    await line(scope, PICTURED).locator('img[data-exercise-substitute="image"]').waitFor()
    assert.equal(await scope.locator(`[data-line="${id(39)}"]`).locator('[data-exercise-animation], [data-exercise-substitute]').count(), 0)
  }

  before(async () => {
    browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
    db.assignments.push({ id: id(99), token_hash: hash(OLD_TOKEN), token_expires_at: new Date(Date.now() + 864e5).toISOString(), scheduled_on: '2026-11-04', snapshot: OLD_SNAPSHOT })
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await backend(context)
    coach = await context.newPage()
    await coach.goto(site)
    await coach.getByLabel('E-mail').fill('coach@demo.test')
    await coach.getByLabel('Mot de passe').fill('test')
    await coach.getByRole('button', { name: 'Se connecter' }).click()
    await coach.getByText('Club test').first().waitFor()
    await coach.goto(`${site}#/athletes/${ATHLETE}/semaine/${WORKOUT}`)
  })
  after(() => browser?.close())

  test('le coach voit l’aperçu animé avant d’envoyer, sans rien enregistrer', async () => {
    const before = db.assignments.length
    await coach.getByRole('button', { name: 'Aperçu client' }).click()
    const preview = coach.getByLabel('Aperçu de la séance côté client')
    await expectSession(preview)
    assert.ok(await preview.getByRole('button', { name: 'Valider' }).first().isDisabled())
    assert.equal(db.assignments.length, before)
    await coach.getByRole('button', { name: "Masquer l'aperçu client" }).click()
  })

  test('assigner crée le lien et ouvre l’aperçu', async () => {
    await coach.getByRole('button', { name: 'Assigner à Client Test' }).click()
    link = await coach.getByLabel('Lien de la séance').inputValue()
    await coach.getByLabel('Aperçu de la séance côté client').waitFor()
    assert.match(link, /#\/s\/[\w-]{22}$/)
    assert.equal(await coach.getByText("Séance modifiée depuis l'envoi").count(), 0)
  })

  for (const [name, options] of [['mobile', { isMobile: true, hasTouch: true }], ['ordinateur', { viewport: { width: 1366, height: 850 } }]]) {
    test(`le client voit chaque animation sur sa ligne, sans compte (${name})`, async () => {
      const { page, context } = await client(link, options)
      await expectSession(page)
      assert.equal(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sb-')).length), 0)
      assert.ok(await page.evaluate(() => window.shift) < 0.02, 'saut de mise en page')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'débordement horizontal')
      await context.close()
    })
  }

  test('un lien assigné avant les animations les affiche aussi', async () => {
    const { page, context } = await client(`${site}#/s/${OLD_TOKEN}`)
    await expectSession(page)
    await context.close()
  })

  test('rien n’est chargé pour une animation hors écran', async () => {
    const { page, context, asked } = await client(link)
    await expectState(page, SQUAT, 'ready')
    await page.evaluate(() => scrollTo(0, 0))
    assert.ok(!asked.some((u) => u.includes('row-ergometer.webp')))
    await expectState(page, ROW, 'ready')
    assert.ok(asked.some((u) => u.includes('row-ergometer.webp')))
    await context.close()
  })

  test('3D impossible : l’image de secours prend le relais', async () => {
    const { page, context } = await client(link, {}, (c) => c.route('**/body.bin*', (r) => r.abort()))
    await expectState(page, SQUAT, 'still')
    await context.close()
  })

  test('3D et image de secours absentes : visuel de remplacement, saisie toujours possible', async () => {
    const { page, context } = await client(link, {}, async (c) => { await c.route('**/body.bin*', (r) => r.abort()); await c.route('**/posters/*.webp*', (r) => (r.request().resourceType() === 'image' ? r.abort() : r.continue())) })
    await expectState(page, SQUAT, 'failed')
    await line(page, SQUAT).locator('img[data-exercise-substitute="image"]').waitFor()
    await expectState(page, BENCH, 'failed')
    await line(page, BENCH).locator('[data-exercise-substitute="neutral"]').waitFor()
    await line(page, BENCH).getByRole('button', { name: 'Valider' }).first().click()
    await line(page, BENCH).getByRole('button', { name: 'Validée ✓' }).waitFor()
    await page.getByText('1 série validée').waitFor()
    await context.close()
  })

  test('mouvement réduit : image fixe, lecture à la demande', async () => {
    const { page, context } = await client(link, { reducedMotion: 'reduce' })
    await expectState(page, SQUAT, 'ready')
    const picture = () => line(page, SQUAT).locator('canvas').evaluate((c) => c.toDataURL())
    const still = await picture()
    await page.waitForTimeout(800)
    assert.equal(await picture(), still)
    await line(page, SQUAT).getByRole('button', { name: 'Lire' }).click()
    await page.waitForTimeout(800)
    assert.notEqual(await picture(), still)
    await context.close()
  })
})
