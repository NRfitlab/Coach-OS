// Planche-contact : une ligne par exercice, plusieurs images clés, dans l'ordre du mouvement.
// S'ouvre seule dans le navigateur (npm run dev), ou se photographie avec planche.mjs.
// ?ex=front-raise,shrug (tous sinon) &images=6 &largeur=200 &tour=90 (ajoute la même ligne vue sous un autre angle)
import { CATALOG } from '../catalog'
import { getStage, type Player } from '../engine/stage'

const ask = new URLSearchParams(location.search), N = Number(ask.get('images') ?? 6), W = Number(ask.get('largeur') ?? 200), turn = Number(ask.get('tour') ?? 0)
const slugs = ask.get('ex')?.split(',') ?? [...CATALOG.keys()]
const say = (s: string) => { document.title = s; document.body.dataset.etat = s }

/** Instants à montrer : toutes les poses clés, complétées par le milieu des plus longs trajets jusqu'à `n` images. */
export function moments(beats: Player['beats'], n: number): number[] {
  const at = beats.keys.map((k) => k.at + k.hold / 2)
  at[at.length - 1] = beats.duration - 1e-3
  while (at.length < n) { let i = 1; for (let k = 1; k < at.length; k++) if (at[k] - at[k - 1] > at[i] - at[i - 1] + 1e-6) i = k; at.splice(i, 0, (at[i] + at[i - 1]) / 2) }
  return at
}

function canvasOf(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
async function open(slug: string, w: number, still = false) {
  const entry = CATALOG.get(slug)
  if (!entry) throw new Error(`aucune animation « ${slug} »`)
  const canvas = canvasOf(w, Math.round(w * 1.25))
  return { entry, canvas, player: await (await getStage()).open(entry.exercise, canvas, { still }) }
}

/** Image de secours : départ, milieu du trajet et pose clé, côte à côte, au format des images existantes. */
async function poster(slug: string): Promise<string> {
  const { canvas, player } = await open(slug, 240, true), K = player.beats.keys, out = canvasOf(720, 300), g = out.getContext('2d')!
  const middle = K.length > 4 ? player.duration * 0.72 : (K[0].at + K[0].hold + (K[1]?.at ?? 0)) / 2
  ;[0, middle, player.keyTime].forEach((t, i) => { player.seek(t); g.drawImage(canvas, i * 240, 0) })
  player.dispose()
  return out.toDataURL('image/webp', 0.72)
}
Object.assign(window, { poster })

async function sheet() {
  let failed = 0
  for (const [i, slug] of slugs.entries()) {
    say(`${i + 1} sur ${slugs.length}`)
    const row = document.createElement('section'), title = document.createElement('p')
    title.style.margin = '6px 8px'; row.append(title); document.body.append(row)
    try {
      const { entry, canvas, player } = await open(slug, W), times = moments(player.beats, N)
      title.textContent = `${entry.exercise.name} · ${entry.exercise.label} · ${player.duration.toFixed(1)} s`
      for (const deg of turn ? [0, turn] : [0]) {
        if (deg) player.orbit(deg)
        const strip = canvasOf(W * N, canvas.height * Math.ceil(times.length / N)), g = strip.getContext('2d')!
        times.forEach((t, k) => { player.seek(t); const x = (k % N) * W, y = Math.floor(k / N) * canvas.height; g.drawImage(canvas, x, y); g.fillStyle = '#8d929b'; g.font = '11px system-ui'; g.fillText(`${t.toFixed(2)} s`, x + 6, y + canvas.height - 6) })
        strip.style.display = 'block'; row.append(strip)
      }
      player.dispose()
    } catch (e) { failed++; title.textContent = `ÉCHEC ${slug} : ${(e as Error).message}`; title.style.color = '#ff7a70' }
  }
  document.body.dataset.echecs = String(failed)
  say('prête')
}
if (ask.has('attente')) say('prête'); else void sheet()
