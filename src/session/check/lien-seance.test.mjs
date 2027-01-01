// Parcours « assigner une séance, ouvrir le lien, suivre le programme guidé, agrandir un geste » : npm test
// Un seul fichier : node --test src/session/check/lien-seance.test.mjs
// Les tests de navigateur demandent Playwright (npm install --no-save playwright, puis npx playwright install chromium) ; sans lui, ils sont ignorés.
// Supabase est simulé dans le navigateur : aucune requête ne part vers un vrai projet.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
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
const fiche = (n, name, name_fr, texts = {}) => ({
  id: id(n), organization_id: null, name, name_fr, load_basis: 'total', unilateral: false, movements: { slug: 'squat' }, body_zones: ['knee'], technique: null, level: 'beginner', equipment: ['barbell'],
  primary_muscles: ['quadriceps'], secondary_muscles: [], description: `Description de ${name}.`, steps: [`Première étape de ${name}.`, 'Deuxième étape.'], cues: ['Consigne.'], common_mistakes: ['Erreur.'], ...texts,
})
const SQUAT = fiche(10, 'Back squat', 'Squat arrière'), BENCH = fiche(11, 'Incline bench press', 'Développé incliné')
const OWN = fiche(12, 'Squat maison', null, { organization_id: ORG, description: null, steps: [], cues: [], common_mistakes: [] })
const BARBELL = fiche(13, 'Barbell row', 'Rowing barre')
const ROW = fiche(14, 'Row ergometer', 'Rameur')
const EXERCISES = [SQUAT, BENCH, OWN, BARBELL, ROW]
const force = { mode: 'force', sets: 3, reps: 5, load: { type: 'kg', value: 60 }, restSeconds: 120 }
const line = (n, e, prescription = force) => ({ id: id(n), exercise_id: e?.id ?? null, position: n, notes: null, prescription })
const block = (n, kind, lines, params = {}) => ({ id: id(n), kind, label: null, notes: null, params, position: n, workout_exercises: lines })
const BLOCKS = [
  block(20, 'straight', [line(30, SQUAT), line(31, OWN)]),
  block(21, 'superset', [line(32, BENCH), line(33, BARBELL)]),
  block(22, 'amrap', [line(34, ROW, { mode: 'conditioning', quantityKind: 'meters', quantity: 250 }), line(35, SQUAT, { mode: 'conditioning', quantityKind: 'reps', quantity: 10 })], { minutes: 12 }),
  block(23, 'cooldown', [line(39, null, { mode: 'libre', instruction: 'Respiration calme' })]),
]
const DAY = new Date().toISOString().slice(0, 10)
const workoutRow = () => ({
  id: WORKOUT, athlete_id: ATHLETE, organization_id: ORG, title: 'Séance test', scheduled_on: DAY, quality: 'strength', planned_minutes: 60,
  notes: null, context: 'gym', created_at: `${DAY}T08:00:00Z`, created_by: COACH,
  workout_blocks: BLOCKS,
})
/** Snapshot tel qu'il était enregistré avant les animations (sans loadBasis ni unilateral). */
const OLD_SNAPSHOT = {
  v: 1, builtAt: '2026-11-04T10:00:00Z', workout: { title: 'Séance de novembre', scheduledOn: '2026-11-04', quality: 'strength', plannedMinutes: null }, references: [],
  blocks: BLOCKS.map((b) => ({ id: b.id, kind: b.kind, params: b.params, lines: b.workout_exercises.map((l) => {
    const e = EXERCISES.find((x) => x.id === l.exercise_id)
    return { id: l.id, exerciseId: l.exercise_id, name: e?.name ?? null, nameFr: e?.name_fr ?? null, prescription: l.prescription }
  }) })),
}
const sheetOf = ({ id: _, organization_id, load_basis, movements, ...e }) => ({ ...e, movement_slug: movements.slug })

// ---------- sans navigateur ----------
describe('association exercice et animation', () => {
  test('chaque exercice de la bibliothèque commune a son animation et son image de secours', async () => {
    const { findAnimation } = await vite.ssrLoadModule('/src/exercise-animations/catalog.ts')
    const list = fromMigrations()
    assert.ok(list.length >= 447, `${list.length} exercices lus`)
    assert.deepEqual(list.filter((e) => !findAnimation(e.name)?.poster).map((e) => e.name), [])
  })

  test('aucun lien vidéo ni image tierce dans le code de l’application et des fonctions', () => {
    const walk = (dir) => readdirSync(new URL(dir, `file://${root}`), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}${f.name}/`) : [`${dir}${f.name}`]))
    const banned = new RegExp(['you' + 'tu', 'rep' + 'db', 'image' + '_paths', 'video' + '_url', 'exercise' + '-images'].join('|'), 'i')
    const files = [...walk('src/'), ...walk('supabase/functions/'), 'index.html'].filter((f) => /\.(tsx?|mjs|css|html|json|md)$/.test(f))
    assert.ok(files.length > 500)
    assert.deepEqual(files.filter((f) => banned.test(readFileSync(new URL(f, `file://${root}`), 'utf8'))), [])
  })
})

describe('fiches transmises au client par la vraie Edge Function', () => {
  const LONG = `${'Phrase longue. '.repeat(120)}Fin.`
  const rows = { exercises: [{ ...SQUAT, description: LONG }, OWN, BENCH] }
  let filter = null

  /** Exécute le fichier déployé, avec une base de test à la place de supabase-js. */
  async function call(body) {
    const source = readFileSync(new URL('supabase/functions/athlete-session/index.ts', `file://${root}`), 'utf8')
      .replace("'npm:@supabase/supabase-js@2'", `'data:text/javascript,export const createClient = (...a) => globalThis.testClient(...a)'`)
      .replace("'npm:zod@3'", `'${import.meta.resolve('zod')}'`)
    let handler
    const from = (table) => {
      let wanted = null, columns = ''
      const answer = () => {
        if (table === 'assignments') return { id: id(99), organization_id: ORG, scheduled_on: DAY, status: 'assigned', snapshot: OLD_SNAPSHOT, token_expires_at: '2999-01-01T00:00:00Z', completed_at: null, session_rpe: null, athlete_comment: null }
        const names = columns.split(',').map((c) => c.trim().replace(/\(.*/, ''))
        return (rows[table] ?? []).filter((r) => !wanted || wanted.includes(r.id)).map((r) => Object.fromEntries(names.map((n) => [n, r[n]])))
      }
      const q = { select: (c) => { columns = c; return q }, in: (_, v) => { wanted = v; return q }, or: (f) => { filter = f; return q }, eq: () => q, order: () => q, maybeSingle: () => q, then: (ok) => ok({ data: answer(), error: null }) }
      return q
    }
    globalThis.testClient = () => ({ from })
    globalThis.Deno = { serve: (h) => { handler = h }, env: { get: () => 'http://test' } }
    await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source, { mode: 'transform' })).toString('base64')}`)
    const res = await handler(new Request('http://test', { method: 'POST', body: JSON.stringify(body) }))
    return { status: res.status, json: await res.json() }
  }

  test('la page du client lit le texte exact de la base, même long', async () => {
    const { SessionSchema } = await vite.ssrLoadModule('/src/session/api.ts')
    const { status, json } = await call({ action: 'get', token: 'a'.repeat(22) })
    assert.equal(status, 200)
    const { sheets } = SessionSchema.parse(json)
    assert.ok(sheets, 'la fonction n’envoie pas les fiches')
    for (const r of rows.exercises) assert.deepEqual(sheets[r.id], sheetOf(r))
    assert.equal(sheets[ROW.id], undefined, 'exercice sans fiche')
    assert.equal(filter, `organization_id.is.null,organization_id.eq.${ORG}`)
    assert.ok(json.images, 'les pages client déjà ouvertes exigent encore ce champ')
  })
})

describe('programme guidé, toutes dimensions de séance', async () => {
  globalThis.window ??= { matchMedia: () => ({ matches: false }) }
  const { SESSIONS } = await vite.ssrLoadModule('/src/session/check/seances.ts')
  const { viewOf } = await vite.ssrLoadModule('/src/session/guide/model.ts')
  const { default: Guide } = await vite.ssrLoadModule('/src/session/guide/ProgrammeGuide.tsx')
  const { SnapshotSchema } = await vite.ssrLoadModule('/src/domain/snapshot.ts')
  const { createElement } = await import('react'), { renderToStaticMarkup } = await import('react-dom/server')
  const escape = (t) => renderToStaticMarkup(createElement('i', null, t)).slice(3, -4)
  const render = (view) => renderToStaticMarkup(createElement(Guide, { view, sheets: {}, sheetsState: 'ready', onRetrySheets() {}, sets: [], refused: [], onSave() {}, done: false, end: null, guide: false, onGuide() {}, toTop() {} }))

  for (const [key, { snapshot }] of [...Object.entries(SESSIONS), ['ancienne', { snapshot: SnapshotSchema.parse(OLD_SNAPSHOT) }]]) {
    test(`séance « ${key} » : rien ne manque au programme`, () => {
      const view = viewOf(snapshot, null), html = render(view)
      for (const b of view.blocks) for (const v of [b.rule, ...b.items.flatMap((x) => [x.name, x.dose, x.load, x.text])]) if (v) assert.ok(html.includes(escape(v)), v)
      assert.ok(!/undefined|NaN|null|\[object/.test(html.replace(/<[^>]*>/g, ' ')), 'valeur vide affichée')
    })
  }

  test('les règles de bloc et « par côté » sont lues dans le snapshot', () => {
    const { blocks } = viewOf(SESSIONS.longue.snapshot, null), rule = (label) => blocks.find((b) => b.label === label).rule
    assert.equal(rule('AMRAP'), '12 min, le plus de tours possible')
    assert.equal(rule('Circuit'), '3 tours, 1 min 30 de repos entre les tours')
    assert.equal(blocks[3].items[0].dose, '10 rép. par côté')
    assert.equal(blocks[3].items[0].load, '16 kg par haltère')
  })
})

// ---------- avec navigateur ----------
describe('parcours dans le navigateur', { skip: chromium ? false : 'Playwright absent' }, () => {
  const site = 'http://localhost:5390/'
  const db = { assignments: [], workout: workoutRow(), sheets: true, broken: false, refuse: null }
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
      if (table === 'athlete-session') {
        const body = { sets: [], ...req.postDataJSON() }, a = db.assignments.find((x) => x.token_hash === hash(body.token))
        if (!a) return reply({ error: 'unknown_link' }, 404)
        if (body.action === 'save') {
          if (db.refuse?.(body)) return reply({ error: 'bad_request' }, 400)
          const empty = { reps: null, loadKg: null, rpe: null, durationS: null, distanceM: null, note: null }
          const same = (s) => body.sets.some((n) => n.lineId === s.lineId && n.setIndex === s.setIndex)
          a.sets = [...(a.sets ?? []).filter((s) => !same(s)), ...body.sets.map((s) => ({ ...empty, ...s }))]
          return reply({ ok: true })
        }
        return reply({
          assignment: { id: a.id, scheduledOn: a.scheduled_on, status: 'assigned', completedAt: null, sessionRpe: null, comment: null, expiresAt: a.token_expires_at },
          snapshot: a.snapshot, sets: a.sets ?? [],
          ...(db.sheets && { sheets: Object.fromEntries(EXERCISES.map((e) => [e.id, sheetOf(e)])) }),
          ...(db.broken && { sheets: { ...Object.fromEntries(EXERCISES.map((e) => [e.id, sheetOf(e)])), [BENCH.id]: { name: 1 } } }),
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
    await page.getByRole('button', { name: /^(Commencer|Reprendre)/ }).or(page.getByRole('button', { name: /^Valider/ })).first().waitFor()
    return { page, context, asked }
  }
  const open = (page, name) => page.locator('li button', { hasText: name }).first().click()
  const zoom = (scope, name) => scope.getByRole('button', { name: `Agrandir le geste et lire la fiche : ${name}` })
  const gesture = (scope, name) => scope.locator('div', { has: zoom(scope, name) }).last()
  const sheet = (page) => page.locator('dialog[open]')
  const seconds = async (timer) => { const [, m, s] = (await timer.innerText()).match(/(\d+):(\d\d)/); return m * 60 + +s }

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

  test('le coach suit l’aperçu guidé avant d’envoyer, sans rien enregistrer', async () => {
    const before = db.assignments.length
    await coach.getByRole('button', { name: 'Aperçu client' }).click()
    const preview = coach.getByLabel('Aperçu de la séance côté client')
    await preview.getByText('12 min, le plus de tours possible').waitFor()
    await preview.getByRole('button', { name: 'Commencer' }).click()
    assert.ok(await preview.getByRole('button', { name: 'Valider la série 1' }).isDisabled())
    await zoom(preview, 'Squat arrière').click()
    await sheet(coach).getByText('Première étape de Back squat.').waitFor()
    await coach.keyboard.press('Escape')
    assert.equal(await sheet(coach).count(), 0)
    assert.equal(db.assignments.length, before)
    await coach.getByRole('button', { name: "Masquer l'aperçu client" }).click()
  })

  test('le bouton « i » et la page Exercices ouvrent la même vue', async () => {
    await coach.getByRole('button', { name: 'Fiche de l’exercice' }).first().click()
    await sheet(coach).getByText('Première étape de Back squat.').waitFor()
    await sheet(coach).getByRole('button', { name: 'Valider la fiche' }).waitFor()
    await sheet(coach).getByRole('button', { name: 'Fermer' }).click()
    assert.equal(await sheet(coach).count(), 0)
  })

  test('assigner crée le lien et ouvre l’aperçu', async () => {
    await coach.getByRole('button', { name: 'Assigner à Client Test' }).click()
    link = await coach.getByLabel('Lien de la séance').inputValue()
    await coach.getByLabel('Aperçu de la séance côté client').waitFor()
    assert.match(link, /#\/s\/[\w-]{22}$/)
    assert.equal(await coach.getByText("Séance modifiée depuis l'envoi").count(), 0)
  })

  for (const [name, options] of [['mobile', { isMobile: true, hasTouch: true }], ['ordinateur', { viewport: { width: 1366, height: 850 } }]]) {
    test(`ouvrir puis fermer un geste ramène exactement au même point (${name})`, async () => {
      const { page, context } = await client(link, options)
      await open(page, 'Squat arrière')
      await page.getByRole('button', { name: 'Valider la série 1' }).click()
      await page.getByRole('textbox', { name: 'Charge (kg)' }).fill('72,5')
      const timer = page.getByRole('timer'), before = await seconds(timer), scroll = await page.evaluate(() => scrollY)
      const closings = [
        () => page.keyboard.press('Escape'),
        () => sheet(page).getByRole('button', { name: 'Fermer' }).click(),
        () => page.mouse.click(5, 5),
      ]
      for (const close of closings) {
        await zoom(page, 'Squat arrière').focus()
        await page.keyboard.press('Enter')
        const view = sheet(page)
        await view.getByText('Description de Back squat.').waitFor()
        await view.locator('[data-exercise-animation="ready"]').waitFor({ timeout: 30_000 })
        assert.ok(await seconds(view.getByRole('timer')) <= before, 'le repos reste visible')
        const big = await view.locator('[data-exercise-animation]').boundingBox(), small = await gesture(page, 'Squat arrière').boundingBox()
        assert.ok(big.width > small.width * 1.3, `geste agrandi : ${small.width} puis ${big.width}`)
        await page.waitForTimeout(1100)
        await close()
        assert.equal(await sheet(page).count(), 0)
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Agrandir le geste et lire la fiche : Squat arrière')
      }
      const now = await seconds(timer)
      assert.ok(now <= before - 3 && now > before - 60, `le repos a continué : ${before} puis ${now}`)
      assert.equal(await page.getByRole('textbox', { name: 'Charge (kg)' }).inputValue(), '72,5')
      await page.getByRole('button', { name: 'Série 2', exact: true }).waitFor()
      assert.equal(await page.getByRole('button', { name: 'Série 2', exact: true }).getAttribute('aria-current'), 'step')
      assert.equal(await page.evaluate(() => scrollY), scroll)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'débordement horizontal')
      await context.close()
      db.assignments.at(-1).sets = []
    })
  }

  test('programme guidé du début à la fin, chaque geste avec sa fiche, sans compte', async () => {
    const { page, context } = await client(link)
    await page.getByRole('button', { name: 'Commencer' }).click()
    const check = async (e) => {
      await zoom(page, e.name_fr ?? e.name).first().click()
      await sheet(page).getByRole('heading', { level: 2, name: e.name_fr ?? e.name, exact: true }).waitFor()
      await sheet(page).getByText(e.steps[0] ?? 'Cette fiche n’a pas encore d’explications.').waitFor()
      await page.keyboard.press('Escape')
    }
    await check(SQUAT)
    for (const i of [1, 2, 3]) await page.getByRole('button', { name: `Valider la série ${i}` }).click()
    await check(OWN)
    await page.locator('[data-exercise-substitute]').waitFor()
    for (const i of [1, 2, 3]) await page.getByRole('button', { name: `Valider la série ${i}` }).click()
    await check(BENCH); await check(BARBELL)
    for (const i of [1, 2, 3]) await page.getByRole('button', { name: `Valider le tour ${i}` }).click()
    await check(ROW)
    await page.getByRole('button', { name: 'Valider', exact: true }).click()
    await page.getByText('Respiration calme').last().waitFor()
    await page.getByRole('button', { name: /^Ensuite/ }).click()
    await page.getByLabel('RPE de la séance (1 à 10)').selectOption('7')
    await page.getByRole('button', { name: 'Terminer la séance' }).last().click()
    await page.getByText('Enregistré.', { exact: true }).waitFor()
    assert.equal(db.assignments.at(-1).sets.length, 14)
    assert.equal(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sb-')).length), 0)
    await context.close()
    db.assignments.at(-1).sets = []
  })

  test('« retour » ramène du guide au programme et referme une fiche ouverte', async () => {
    const { page, context } = await client(link)
    await open(page, 'Développé incliné')
    await zoom(page, 'Développé incliné').click()
    await page.goBack()
    await page.getByRole('button', { name: /^Commencer/ }).waitFor()
    assert.equal(await sheet(page).count(), 0)
    await context.close()
  })

  test('fiches non reçues : le client en est averti et peut réessayer, sans perdre sa séance', async () => {
    db.sheets = false
    const { page, context } = await client(`${site}#/s/${OLD_TOKEN}`)
    await open(page, 'Rameur')
    await zoom(page, 'Rameur').click()
    await sheet(page).getByText('Les explications n’ont pas pu être chargées.').waitFor()
    await sheet(page).locator('[data-exercise-animation="ready"]').waitFor({ timeout: 30_000 })
    db.sheets = true
    await sheet(page).getByRole('button', { name: 'Réessayer' }).click()
    await sheet(page).getByText('Description de Row ergometer.').waitFor()
    await page.keyboard.press('Escape')
    await page.getByText('12 min, le plus de tours possible').last().waitFor()
    await context.close()
  })

  test('une fiche illisible ou absente n’emporte pas les autres, et rien ne reste de la précédente', async () => {
    db.broken = true
    const removed = EXERCISES.pop()
    const { page, context } = await client(link)
    await open(page, 'Développé incliné')
    await zoom(page, 'Rowing barre').click()
    await sheet(page).getByText('Description de Barbell row.').waitFor()
    await page.keyboard.press('Escape')
    await zoom(page, 'Développé incliné').click()
    await sheet(page).getByText('Les explications n’ont pas pu être chargées.').waitFor()
    assert.ok(!(await sheet(page).innerText()).includes('Barbell row'))
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Programme' }).click()
    await open(page, 'Rameur')
    await zoom(page, 'Rameur').click()
    await sheet(page).getByText('Cet exercice n’a pas encore de fiche.').waitFor()
    await context.close()
    EXERCISES.push(removed)
    db.broken = false
  })

  test('série refusée par le serveur : à valider de nouveau, avec ses valeurs', async () => {
    db.refuse = (b) => b.sets.some((s) => s.loadKg === 999)
    const { page, context } = await client(link)
    await open(page, 'Squat arrière')
    await page.getByRole('textbox', { name: 'Charge (kg)' }).fill('999')
    await page.getByRole('button', { name: 'Valider la série 1' }).click()
    await page.getByRole('button', { name: 'Série 1, refusée' }).click()
    assert.equal(await page.getByRole('textbox', { name: 'Charge (kg)' }).inputValue(), '999')
    await page.getByRole('textbox', { name: 'Charge (kg)' }).fill('70')
    await page.getByRole('button', { name: 'Valider la série 1' }).click()
    await page.getByRole('button', { name: 'Série 1, validée' }).waitFor()
    db.refuse = null
    await context.close()
    db.assignments.at(-1).sets = []
  })

  test('geste : chargement différé, images de secours, puis séance utilisable sans visuel', async () => {
    const first = await client(link)
    await first.page.waitForTimeout(500)
    assert.ok(!first.asked.some((u) => u.includes('.webp')), 'aucun geste chargé sur le programme')
    await first.context.close()
    const second = await client(link, {}, async (c) => {
      await c.route('**/body.bin*', (r) => r.abort())
      await c.route('**/posters/*.webp*', (r) => (r.request().resourceType() === 'image' && r.request().url().includes('incline') ? r.abort() : r.continue()))
    })
    await open(second.page, 'Squat arrière')
    await second.page.locator('[data-exercise-animation="still"]').waitFor({ timeout: 30_000 })
    await second.page.getByRole('button', { name: 'Programme' }).click()
    await open(second.page, 'Développé incliné')
    await second.page.locator('[data-exercise-animation="failed"] [data-exercise-substitute]').first().waitFor({ timeout: 30_000 })
    await second.page.getByRole('button', { name: 'Valider le tour 1' }).click()
    await second.page.getByRole('button', { name: 'Tour 1, validé' }).waitFor()
    await second.context.close()
  })

  test('mouvement réduit : geste fixe, lecture à la demande', async () => {
    const { page, context } = await client(link, { reducedMotion: 'reduce' })
    await open(page, 'Squat arrière')
    await page.locator('[data-exercise-animation="ready"]').waitFor({ timeout: 30_000 })
    const picture = () => page.locator('canvas').first().evaluate((c) => c.toDataURL()), still = await picture()
    await page.waitForTimeout(800)
    assert.equal(await picture(), still)
    await page.getByRole('button', { name: 'Lire', exact: true }).click()
    await page.waitForTimeout(800)
    assert.notEqual(await picture(), still)
    assert.equal(await sheet(page).count(), 0, 'le bouton lecture n’ouvre pas la fiche')
    await context.close()
  })
})
