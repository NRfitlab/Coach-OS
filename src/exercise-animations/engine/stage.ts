// Une seule scène 3D pour toute l'application. À chaque image, toutes les animations visibles sont dessinées côte à côte
// sur une même planche, puis découpées vers leurs canvas : une seule lecture de la carte graphique, quel que soit leur nombre.
import {
  AmbientLight, Bone, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Int16BufferAttribute, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Skeleton, SkinnedMesh, Vector3, WebGLRenderer,
} from 'three'
import { readBody, type Body } from './body'
import bodyUrl from './body.bin?url'
import { makeLoad, plan } from './load'
import { U, setEffort, setVolume, tissue } from './muscles'
import { momentAt, type Bones, type Frame, type Moment } from './pose'
import { far, makePrepare, moveMarks, shapesOf, type Beats, type Prepare, type Prepared } from './prepare'
import { makeProps, type PropSet } from './props'
import type { Ask } from './prepare.worker'
import type { Exercise } from './types'

export type Colors = { main: string; help: string; body: string; short: string }
export const COLORS: Colors = { main: '#dfe95f', help: '#3fd0c0', body: '#b6b7b9', short: '#28292d' }
export type Layer = 'muscles' | 'fibres'
export type Player = {
  setPlaying(p: boolean): void
  setLayer(l: Layer): void
  setColors(c: Partial<Colors>): void
  setVisible(v: boolean): void
  /** Va à un instant précis (s) et redessine tout de suite. */
  seek(t: number): void
  /** Tourne la caméra autour du personnage, en degrés. */
  orbit(deg: number): void
  resize(width: number, height: number): void
  readonly duration: number
  readonly keyTime: number
  readonly time: number
  readonly beats: Beats
  dispose(): void
}
type Palette = Record<keyof Colors, Color>
type Inner = {
  ex: Exercise; ctx: CanvasRenderingContext2D; data: Prepared; props: PropSet; travel: number
  colors: Palette; layer: Layer; mix: number; w: number; h: number; time: number; playing: boolean; visible: boolean; dirty: boolean
  cam: { pivot: Vector3; half: number; wide: number; az: number; el: number }; onFail: () => void
}
type Tile = { p: Inner; x: number; y: number; w: number; h: number }
type OpenOptions = { colors?: Partial<Colors>; layer?: Layer; still?: boolean; visible?: boolean; onFail?: () => void; signal?: AbortSignal }

const pause = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) })
const palette = (c?: Partial<Colors>): Palette => { const all = { ...COLORS, ...c }; return { main: new Color(all.main), help: new Color(all.help), body: new Color(all.body), short: new Color(all.short) } }

function blob(): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d')
  if (x) {
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64)
    g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.5, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  }
  return new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }))
}

/** Prépare les animations dans un fil séparé ; s'il est indisponible, sur place et par petits morceaux. */
function makePreparer(body: Body, file: ArrayBuffer): (ex: Exercise, signal?: AbortSignal) => Promise<Prepared | null> {
  let local: Prepare | null = null, turn: Promise<unknown> = Promise.resolve()
  const here = (ex: Exercise, signal?: AbortSignal) => {
    const job = turn.then(() => (local ??= makePrepare(body))(ex, pause, () => !!signal?.aborted))
    turn = job.catch(() => {})
    return job
  }
  type Wait = { ex: Exercise; signal?: AbortSignal; done: (p: Prepared | null | Promise<Prepared | null>) => void; fail: (e: Error) => void }
  const waiting = new Map<number, Wait>()
  let worker: Worker | null = null, next = 0
  const giveUp = () => { worker?.terminate(); worker = null; for (const w of waiting.values()) w.done(here(w.ex, w.signal)); waiting.clear() }
  try {
    worker = new Worker(new URL('./prepare.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = giveUp
    worker.onmessage = ({ data }: MessageEvent<{ id: number; done?: Prepared | null; error?: string }>) => {
      const w = waiting.get(data.id); waiting.delete(data.id)
      if (data.error) w?.fail(new Error(data.error)); else w?.done(data.done ?? null)
    }
    worker.postMessage({ body: file } satisfies Ask, [file])
  } catch { worker = null }
  return (ex, signal) => {
    if (!worker) return here(ex, signal)
    const id = next++
    return new Promise((done, fail) => {
      waiting.set(id, { ex, signal, done, fail })
      signal?.addEventListener('abort', () => { if (waiting.has(id)) worker?.postMessage({ cancel: id } satisfies Ask) }, { once: true })
      worker!.postMessage({ id, ex } satisfies Ask)
    })
  }
}

class Stage {
  readonly renderer = new WebGLRenderer({ antialias: true, alpha: true })
  private scene = new Scene()
  private camera = new PerspectiveCamera(26, 1, 5, 400)
  private bones: Bone[] = []
  private mesh: SkinnedMesh
  private shadow = blob()
  private skin: MeshStandardMaterial
  private players = new Set<Inner>()
  private slots: { attr: BufferAttribute; data: Int16Array | null; used: number }[] = []
  private normals = new Map<string, BufferAttribute>()
  private prepared = new Map<Exercise, Prepared>()
  private prepare: ReturnType<typeof makePreparer>
  private pose: Frame
  private load = makeLoad()
  private raf = 0
  private last = 0
  private beat = 0
  private roomy = 0
  private turnOf = 0

  constructor(readonly body: Body, file: ArrayBuffer) {
    const r = this.renderer
    r.toneMapping = NeutralToneMapping
    r.setScissorTest(true)
    r.domElement.addEventListener('webglcontextlost', () => { shared = null; for (const p of [...this.players]) p.onFail() })
    const key = new DirectionalLight('#fffdf2', 2.9), rim = new DirectionalLight('#dfe4ea', 2.4), fill = new DirectionalLight('#e8e8e4', 0.9)
    key.position.set(7, 22, 11); rim.position.set(-12, 10, -14); fill.position.set(-8, 6, 15)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(body.pos, 3))
    g.setAttribute('skinIndex', new BufferAttribute(body.read('si'), 4))
    g.setAttribute('skinWeight', new BufferAttribute(body.read('sw'), 4, true))
    for (const k of ['sa', 'sb', 'sc', 'sd', 'se']) g.setAttribute(k, new BufferAttribute(body.read(k), 4, true))
    g.setIndex(new BufferAttribute(body.read('idx'), 1))
    this.skin = tissue(new MeshStandardMaterial({ roughness: 0.52 }))
    const root = new Group()
    this.bones = body.rig.bones.map(() => new Bone())
    root.add(...this.bones)
    this.mesh = new SkinnedMesh(g, this.skin)
    const inverse = body.rig.bones.map((b) => { const [x, y, z] = body.rig.joints[b]; return new Matrix4().makeTranslation(-x, -y, -z) })
    this.mesh.bind(new Skeleton(this.bones, inverse), new Matrix4())
    this.mesh.frustumCulled = false
    root.add(this.mesh)
    this.scene.add(new HemisphereLight('#e6e8ea', '#24262b', 0.8), new AmbientLight('#ffffff', 0.12), key, rim, fill, this.shadow, root)
    // La pose affichée lit directement les os de la scène.
    const bones = Object.fromEntries(body.rig.bones.map((b, i) => [b, { p: this.bones[i].position, q: this.bones[i].quaternion as Quaternion }])) as Bones
    this.pose = { bones, grips: { L: new Vector3(), R: new Vector3() }, reach: 0, com: new Vector3(), support: null }
    this.prepare = makePreparer(body, file)
  }

  /** Place une correction dans la mémoire graphique, en réutilisant la plus ancienne. */
  private slot(data: Int16Array): BufferAttribute {
    const now = ++this.turnOf
    let s = this.slots.find((x) => x.data === data)
    if (!s) {
      if (this.slots.length < 64) { s = { attr: new Int16BufferAttribute(data, 4), data, used: now }; this.slots.push(s) }
      else {
        s = this.slots.reduce((a, b) => (b.used < a.used ? b : a))
        ;(s.attr.array as Int16Array).set(data); s.attr.needsUpdate = true; s.data = data
      }
    }
    s.used = now
    return s.attr
  }

  /** Les dernières animations préparées restent en mémoire : revenir en arrière dans une liste est immédiat. */
  private async ready(ex: Exercise, signal?: AbortSignal): Promise<Prepared | null> {
    const known = this.prepared.get(ex), data = known ?? await this.prepare(ex, signal)
    if (!data) return null
    this.prepared.delete(ex); this.prepared.set(ex, data)
    if (this.prepared.size > 16) this.prepared.delete(this.prepared.keys().next().value!)
    return data
  }

  async open(ex: Exercise, canvas: HTMLCanvasElement, o: OpenOptions): Promise<Player> {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas indisponible')
    const data = await this.ready(ex, o.signal)
    o.signal?.throwIfAborted()
    if (!data) throw new Error('Préparation interrompue')
    const { beats, cam } = data, props = makeProps(shapesOf(ex), this.body.rig)
    const p: Inner = {
      ex, ctx, data, props, travel: far(ex), colors: palette(o.colors), layer: o.layer ?? 'muscles', mix: o.layer === 'fibres' ? 1 : 0,
      w: canvas.width, h: canvas.height, time: o.still ? beats.keyTime : 0, playing: false, visible: o.visible ?? true, dirty: true, cam: { ...cam, pivot: new Vector3(...cam.pivot) }, onFail: o.onFail ?? (() => {}),
    }
    let dead = false
    this.players.add(p)
    this.load.pause()
    this.draw([p], 1)
    if (this.renderer.getContext().isContextLost()) { this.players.delete(p); throw new Error('Contexte graphique perdu') }
    this.wake()
    const redraw = () => { p.dirty = true; this.wake() }
    return {
      setPlaying: (x) => { p.playing = x; redraw() },
      setLayer: (l) => { p.layer = l; redraw() },
      setColors: (c) => { p.colors = palette(c); redraw() },
      setVisible: (v) => { p.visible = v; if (v) redraw() },
      seek: (t) => { p.time = t; p.mix = p.layer === 'fibres' ? 1 : 0; this.draw([p], 1) },
      orbit: (deg) => { p.cam.az += deg; redraw() },
      resize: (w, h) => { if (w && h && (w !== p.w || h !== p.h)) { p.w = canvas.width = w; p.h = canvas.height = h; if (!dead) this.draw([p], 1) } },
      get duration() { return beats.duration }, get keyTime() { return beats.keyTime }, get time() { return p.time }, beats,
      dispose: () => { dead = true; this.players.delete(p); props.dispose() },
    }
  }

  /** Lit la pose de l'instant `time` dans les images préparées. */
  private read(p: Inner, m: Moment): Frame {
    const { track, frames, beats } = p.data, f = this.pose, n = this.bones.length * 7 + 6
    const t = Math.min(frames, Math.max(0, (p.time / beats.duration) * frames)), i = Math.min(frames - 1, Math.floor(t)), u = t - i, v = 1 - u
    let a = i * n, b = a + n
    for (const { position, quaternion } of this.bones) {
      position.set(track[a] * v + track[b] * u, track[a + 1] * v + track[b + 1] * u, track[a + 2] * v + track[b + 2] * u)
      quaternion.set(track[a + 3] * v + track[b + 3] * u, track[a + 4] * v + track[b + 4] * u, track[a + 5] * v + track[b + 5] * u, track[a + 6] * v + track[b + 6] * u)
      // longueur d'origine : le solveur rend parfois une rotation non unitaire, à afficher telle quelle
      const size = Math.hypot(track[a + 3], track[a + 4], track[a + 5], track[a + 6]); quaternion.normalize(); quaternion.set(quaternion.x * size, quaternion.y * size, quaternion.z * size, quaternion.w * size)
      a += 7; b += 7
    }
    f.grips.L.set(track[a] * v + track[b] * u, track[a + 1] * v + track[b + 1] * u, track[a + 2] * v + track[b + 2] * u)
    f.grips.R.set(track[a + 3] * v + track[b + 3] * u, track[a + 4] * v + track[b + 4] * u, track[a + 5] * v + track[b + 5] * u)
    f.key = m.i; f.u = m.u; f.loop = p.time / beats.duration
    return f
  }

  /** Dessine des animations sur la planche, puis les découpe vers leurs canvas. */
  private draw(list: readonly Inner[], detail: number) {
    const r = this.renderer, c = r.domElement
    for (const sheet of plan(list, detail)) {
      const w = Math.max(sheet.w, c.width), h = Math.max(sheet.h, c.height)
      // La planche ne rétrécit que si elle reste trop grande plusieurs secondes : la recréer coûte cher.
      this.roomy = sheet.w * sheet.h < w * h * 0.5 ? this.roomy + 1 : 0
      if (this.roomy > 180) { r.setSize(sheet.w, sheet.h, false); this.roomy = 0 } else if (w > c.width || h > c.height) r.setSize(w, h, false)
      for (const t of sheet.tiles) this.render(t)
      for (const { p, x, y, w, h } of sheet.tiles) {
        p.ctx.globalCompositeOperation = 'copy'
        p.ctx.drawImage(c, x, c.height - y - h, w, h, 0, 0, p.w, p.h)
        p.dirty = false
      }
    }
  }

  private render({ p, x, y, w, h }: Tile) {
    const { ex, data } = p, { beats, path, folds } = data, m = momentAt(beats, p.time), f = this.read(p, m), g = this.mesh.geometry
    // correction des plis : d'une pose à la suivante, en passant par le milieu
    const [start, mid, end] = path[m.i]
    let from = start, to = end, k = m.u
    if (mid >= 0) { if (k < 0.5) { to = mid; k *= 2 } else { from = mid; k = k * 2 - 1 } }
    g.setAttribute('c1', this.slot(folds[from])); g.setAttribute('c2', this.slot(folds[to])); U.kk.value.set(1 - k, k)
    let n = this.normals.get(data.grip)
    if (!n) { n = new BufferAttribute(data.normal, 4, true); this.normals.set(data.grip, n) }
    g.setAttribute('normal', n)
    setEffort(ex.main, ex.help, m.effort, m.push); setVolume(f.bones); U.belly.value = ex.vacuum ? m.effort : 0
    U.fm.value = p.mix * p.mix * (3 - 2 * p.mix); U.flow.value = p.time / beats.duration
    U.cMain.value.copy(p.colors.main); U.cStab.value.copy(p.colors.help); U.cShort.value.copy(p.colors.short); this.skin.color.copy(p.colors.body)
    // ombre de contact : sous les points proches du sol
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, low = Infinity
    for (const { position: q } of this.bones) { low = Math.min(low, q.y); if (q.y < 9) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z) } }
    this.shadow.visible = x1 > -Infinity
    this.shadow.position.set((x0 + x1) / 2, 0.01, (z0 + z1) / 2 + 0.2); this.shadow.scale.set(Math.max(4, x1 - x0 + 4.5), 1, Math.max(4, z1 - z0 + 5)); this.shadow.material.opacity = Math.max(0.25, Math.min(1, 1.15 - low / 9))
    p.props.update(f)
    if (p.travel) moveMarks(p.props, p.travel, beats, m, p.time)
    this.scene.add(p.props.group)
    const cam = this.camera, tan = Math.tan((cam.fov * Math.PI) / 360), asp = p.w / p.h, dist = Math.max(p.cam.half / tan, p.cam.wide / (tan * asp)), ra = (p.cam.az * Math.PI) / 180, re = (p.cam.el * Math.PI) / 180
    cam.aspect = asp; cam.near = Math.max(1, dist - 40); cam.updateProjectionMatrix()
    cam.position.set(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)).multiplyScalar(dist).add(p.cam.pivot); cam.lookAt(p.cam.pivot)
    this.renderer.setViewport(x, y, w, h); this.renderer.setScissor(x, y, w, h)
    this.renderer.render(this.scene, cam)
    this.scene.remove(p.props.group)
  }

  private wake() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick) } }
  private tick = (now: number) => {
    const began = performance.now(), gap = this.last ? now - this.last : 0
    // Le mouvement suit l'heure, jamais le nombre d'images : même vitesse à 30, 60 ou 120 images par seconde.
    const dt = Math.min(Math.max(gap, 0) / 1000, 0.1); this.last = now
    const all: Inner[] = []
    let pixels = 0
    for (const p of this.players) {
      if (!p.visible) continue
      if (p.playing) { p.time = (p.time + dt) % p.data.beats.duration; p.dirty = true }
      const to = p.layer === 'fibres' ? 1 : 0
      if (p.mix !== to) { p.mix = to > p.mix ? Math.min(1, p.mix + dt / 0.6) : Math.max(0, p.mix - dt / 0.6); p.dirty = true }
      if (p.dirty) { all.push(p); pixels += p.w * p.h }
    }
    // Toutes les animations avancent ensemble. Si l'appareil peine, l'image perd un peu de finesse, puis les
    // animations se relaient à intervalles réguliers.
    const { detail, turns } = this.load.share(pixels), beat = this.beat++
    if (all.length && !document.hidden) this.draw(turns > 1 ? all.filter((_, i) => (i + beat) % turns === 0) : all, detail)
    if (gap) this.load.note(gap, performance.now() - began, pixels)
    this.raf = all.length ? requestAnimationFrame(this.tick) : 0
  }
}

let shared: Promise<Stage> | null = null
/** Charge la scène et le corps une seule fois, à la première animation affichée. */
export function getStage(): Promise<Stage> {
  shared ??= (async () => {
    const res = await fetch(bodyUrl)
    if (!res.ok) throw new Error(`Corps 3D indisponible (${res.status})`)
    const file = await res.arrayBuffer()
    return new Stage(readBody(file), file)
  })().catch((e: unknown) => { shared = null; throw e })
  return shared
}
export const parseColor = (c: string) => `#${new Color(c).getHexString()}`
