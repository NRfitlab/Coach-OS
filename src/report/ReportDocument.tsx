import type { ReactNode } from 'react'
import { QUALITY_LABEL, type Quality } from '../domain/workout'
import { addDays, diffDays, parseISO } from '../lib/week'
import { GROUP_LABEL, LANDMARK, kgUnit, median, num, signed, type Group, type Movement, type ReportModel } from './model'
import type { Poses } from './poses'

/**
 * Le rapport, à l'écran comme en PDF : une seule mise en page, lue par `pdf/render.tsx`.
 * `data-keep` : bloc jamais coupé entre deux pages (`next` : reste avec le suivant). `data-frame` : cadre qui peut continuer.
 * Variantes `@` : la mise en page suit la largeur du rapport, pas celle de l'écran.
 */
const dayMonth = (iso: string): string => { const d = parseISO(iso); return `${d.getDate()}/${d.getMonth() + 1}` }
const dots = (iso: string, year: boolean): string => iso.split('-').reverse().slice(0, year ? 3 : 2).join('.')
const many = (n: number, word: string): string => `${n}\u00a0${word}${n > 1 ? 's' : ''}`
const typeOf = (q: string | null): string => (q && q in QUALITY_LABEL ? QUALITY_LABEL[q as Quality] : 'Autre')
const quality = (q: string | null): string => typeOf(q).toLowerCase()

const H2 = 'font-display text-2xl font-extrabold uppercase leading-none'
const CARD = 'rounded-lg border bg-white p-5 @4xl:p-8'

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded border border-dashed p-4 text-sm text-slate-500">{children}</p>
}

function Tile({ value, label, detail, down = false }: { value: string; label: string; detail: string; down?: boolean }) {
  return (
    <div className="px-5 py-2 @4xl:border-l @4xl:first:border-l-0">
      <dd className={`font-display text-6xl font-extrabold leading-none ${value === '—' ? 'text-slate-500' : down ? 'text-orange-800' : 'text-accent-ink'}`}>{value}</dd>
      <dt className="mt-3 font-semibold">{label}</dt>
      <dd className="mt-1 text-sm text-slate-500">{detail}</dd>
    </div>
  )
}

function Pose({ src }: { src: string | undefined }) {
  return (
    <span className="grid size-13 shrink-0 place-items-center overflow-hidden rounded bg-slate-200">
      {src ? <img src={src} alt="" className="size-13" /> : (
        <svg width="26" height="26" viewBox="0 0 26 26" className="stroke-slate-500" strokeWidth="2" aria-hidden="true">
          <line x1="7" y1="13" x2="19" y2="13" /><line x1="7" y1="6" x2="7" y2="20" /><line x1="19" y1="6" x2="19" y2="20" />
          <line x1="3" y1="9" x2="3" y2="17" /><line x1="23" y1="9" x2="23" y2="17" />
        </svg>
      )}
    </span>
  )
}

/** Peu de mouvements : deux grandes cartes par ligne ; au-delà, trois. */
const FEW = 8
function MovementCard({ m, from, to, pose, large }: { m: Movement; from: string; to: string; pose: string | undefined; large: boolean }) {
  const CHART = large ? 220 : 130
  const span = Math.max(diffDays(from, to), 1)
  const values = m.points.map((p) => p.kg)
  // Échelle d'au moins 5 % de la valeur : une variation infime ne dessine pas une pente raide.
  const middle = (Math.min(...values) + Math.max(...values)) / 2
  const half = Math.max((Math.max(...values) - Math.min(...values)) / 2, middle * 0.025)
  // Marges : les points des dates extrêmes restent entiers.
  const pts = m.points.map((p) => ({
    ...p, x: 2.5 + (diffDays(from, p.day) / span) * 95,
    y: CHART / 2 - ((p.kg - middle) / half) * (CHART / 2 - 24),
  }))
  const a = pts[0]
  const b = pts[pts.length - 1]
  // Chaque étiquette se place du côté opposé à la courbe.
  const startBelow = pts[1].y <= a.y
  const endBelow = pts[pts.length - 2].y < b.y
  const falling = Math.round(m.gain) < 0
  const ink = falling ? 'stroke-orange-800' : 'stroke-accent-ink'
  const fill = falling ? 'fill-orange-800' : 'fill-accent-ink'
  const label = (below: boolean, y: number): number => (below ? y + 6 : y - 22)
  return (
    <li data-keep className="flex flex-col rounded border bg-slate-50 p-4">
      <div className="flex items-center gap-3">
        <Pose src={pose} />
        <div className="min-w-0">
          <h4 className={`font-semibold leading-tight ${large ? 'text-lg' : 'text-base'}`}>{m.label}</h4>
          <p className={`font-display font-extrabold leading-none ${large ? 'text-3xl' : 'text-2xl'} ${falling ? 'text-orange-800' : 'text-accent-ink'}`}>{signed(m.gain)}</p>
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-500">{num(a.kg)} → {num(b.kg)} {kgUnit(m.perHand)} · {many(pts.length, 'séance')}</p>
      <div className="mt-auto pt-2">
        <div className="relative border-b text-sm leading-none" style={{ height: CHART }}>
          <svg width="100%" height={CHART} className="absolute inset-0 overflow-visible" aria-hidden="true">
            {pts.slice(1).map((p, i) => (
              <line key={p.assignmentId} x1={`${pts[i].x}%`} y1={pts[i].y} x2={`${p.x}%`} y2={p.y} strokeWidth="2" className={ink} />
            ))}
            {pts.map((p) => (
              <circle key={p.assignmentId} cx={`${p.x}%`} cy={p.y} r="3.5" strokeWidth="2" className={`${ink} ${p.low ? 'fill-slate-50' : fill}`} />
            ))}
          </svg>
          <span className="absolute text-slate-500" style={{ left: `${Math.min(a.x - 1, 78)}%`, top: label(startBelow, a.y) }}>{num(a.kg)}</span>
          <span className="absolute font-semibold" style={b.x < 20 ? { left: `${b.x}%`, top: label(endBelow, b.y) } : { right: `${99 - b.x}%`, top: label(endBelow, b.y) }}>{num(b.kg)}</span>
        </div>
        <p className="mt-1.5 flex justify-between font-mono text-[11px] leading-none text-slate-500"><span>{dayMonth(from)}</span><span>{dayMonth(to)}</span></p>
      </div>
    </li>
  )
}

function Volume({ m }: { m: ReportModel }) {
  const { weeks, meanTonnes, notes } = m.volume
  const max = Math.max(...weeks.map((w) => w.tonnes))
  const every = Math.ceil(weeks.length / 12)
  return (
    <section data-keep className={`${CARD} flex flex-col`}>
      <h2 className={H2}>Volume hebdomadaire</h2>
      <div className="mt-6">
        {meanTonnes === null ? <Empty>Aucune charge saisie sur la période : le tonnage ne peut pas être calculé.</Empty> : (
          <ol className="flex gap-1.5">
            {weeks.map((w, i) => (
              <li key={w.monday} className="min-w-0 flex-1 text-center text-xs">
                <span className={`block whitespace-nowrap font-semibold leading-5 ${weeks.length > 14 ? 'text-[10px]' : ''}`}>{num(w.tonnes, weeks.length > 14 ? 0 : 1)}</span>
                <span className="flex h-80 items-end" aria-hidden="true">
                  <span className={`block w-full rounded-t ${w.tonnes === max ? 'bg-accent' : 'bg-accent/45'}`} style={{ height: `${Math.max((w.tonnes / max) * 100, 0.6)}%` }} />
                </span>
                <span className="mt-2 block whitespace-nowrap text-slate-500">{i % every === 0 ? <span className={i % (every * 2) === 0 ? '' : 'hidden @4xl:inline'}>{dayMonth(w.monday)}</span> : null}{'\u00a0'}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Tonnes soulevées par semaine (charge × répétitions), semaine du lundi indiqué. Exercices au poids du corps exclus.{notes.length > 0 ? ` ${notes.join(' ')}` : ''}
      </p>
    </section>
  )
}

function Zones({ m }: { m: ReportModel }) {
  const top = m.zones[0]?.sets ?? 0
  const max = Math.max(LANDMARK * 1.25, top * 1.02)
  return (
    <section data-keep className={`${CARD} flex flex-col`}>
      <h2 className={H2}>Répartition par zone</h2>
      <div className="mt-6">
        {top === 0 ? <Empty>Aucune série de force ou de puissance sur la période.</Empty> : (
          <ul className="space-y-6 text-[15px] leading-none">
            {m.zones.map((z) => (
              <li key={z.label} className="grid grid-cols-[9.5rem_1fr_2.5rem] items-center gap-3">
                <span>{z.label}</span>
                <span className="relative block h-3 bg-slate-200" aria-hidden="true">
                  {z.sets > 0 && <span className={`absolute inset-y-0 left-0 rounded-r ${z.sets >= LANDMARK ? 'bg-accent' : 'bg-accent/45'}`} style={{ width: `${(z.sets / max) * 100}%` }} />}
                  <span className="absolute -inset-y-1 w-0.5 bg-slate-900" style={{ left: `${(LANDMARK / max) * 100}%` }} />
                </span>
                <span className="text-right font-semibold">{num(z.sets)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Séries par semaine en moyenne (muscle principal 1, secondaire 0,5 ; force et puissance). Trait vertical = {LANDMARK} séries, repère courant pour faire progresser un muscle.
      </p>
    </section>
  )
}

function Calendar({ m }: { m: ReportModel }) {
  const weeks = m.volume.weeks
  const done = new Map(m.calendar.map((d) => [d.day, d.qualities]))
  const every = Math.ceil(weeks.length / 12)
  return (
    <section data-keep className={CARD}>
      <h2 className={H2}>Calendrier des séances effectuées</h2>
      <div className="mt-6 grid gap-1 text-center text-xs text-slate-500 @4xl:gap-1.5" style={{ gridTemplateColumns: `2rem repeat(${weeks.length}, minmax(0, 1fr))` }}>
        <span />
        {weeks.map((w, i) => <span key={w.monday} className="whitespace-nowrap"><span className={i % (every * 2) === 0 ? '' : 'hidden @4xl:inline'}>{i % every === 0 ? dayMonth(w.monday) : ''}</span></span>)}
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].flatMap((name, i) => [
          <span key={name} className="self-center text-left">{name}</span>,
          ...weeks.map((w) => {
            const day = addDays(w.monday, i)
            const list = done.get(day)
            if (day < m.from || day > m.to) return <span key={day} />
            const title = list ? (list.length > 1 ? many(list.length, 'séance') : typeOf(list[0])) : ''
            return (
              <span key={day} role={list ? 'img' : undefined} aria-label={list ? `${dayMonth(day)} : ${title}` : undefined} className={`grid h-9 place-items-center overflow-hidden rounded ${list ? 'bg-accent font-semibold text-accent-fg' : 'bg-slate-200'}`}>
                {list && weeks.length <= 12 ? <span className="hidden text-[11px] leading-none @4xl:block">{title}</span> : null}
              </span>
            )
          }),
        ])}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Une case = un jour, une colonne = une semaine. {m.calendar.length === 0 ? 'Aucune séance sur la période.' : `${many(m.calendar.length, 'jour')} d’entraînement.`}
      </p>
    </section>
  )
}

function Analysis({ title, items, dot, empty }: { title: string; items: string[]; dot: string; empty: string }) {
  return (
    <section data-keep className={CARD}>
      <h2 className={H2}>{title}</h2>
      {items.length === 0 ? <div className="mt-5"><Empty>{empty}</Empty></div> : (
        <ul className="mt-5 space-y-3 text-[15px] leading-normal">
          {items.map((t) => (
            <li key={t} className="flex gap-3">
              <span className={`mt-2 size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ReportDocument({ model: m, poses }: { model: ReportModel; poses: Poses }) {
  const h = m.highlight
  const groups = ([['upper'], ['lower'], [null]] as [Group | null][])
    .map(([group]) => ({ group, list: m.movements.filter((x) => x.group === group) })).filter((g) => g.list.length > 0)
  const large = m.movements.length <= FEW
  const next = [m.nextBlock.theme, m.nextBlock.period].map((s) => s.trim()).filter(Boolean).join(' · ')
  const noCurve = [
    m.single.length > 0 && `Une seule séance, pas encore de courbe : ${m.single.join(', ')}.`,
    m.unloaded.length > 0 && `Sans charge saisie : ${m.unloaded.join(', ')}.`,
    m.bodyweight.length > 0 && `Au poids du corps, répétitions max sur une série : ${m.bodyweight.map((b) => `${b.label} ${b.sessions > 1 ? `${b.first} → ${b.last}` : b.last}`).join(', ')}.`,
  ].filter(Boolean) as string[]
  return (
    <article data-theme="dark" className="@container bg-slate-50 text-slate-900">
      <div data-report className="flex flex-col gap-6 p-5 @4xl:gap-9 @4xl:p-16">
        <header data-keep>
          <div className="flex items-center justify-between gap-4">
            <p className="label-mono flex items-center gap-3 text-slate-500">
              <span className="size-2.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>Performance report · {dots(m.from, m.from.slice(0, 4) !== m.to.slice(0, 4))} → {dots(m.to, true)}</span>
            </p>
            <p className="flex shrink-0 items-center gap-2 font-display text-xl font-extrabold uppercase leading-none">
              <span className="grid size-7 place-items-center rounded bg-accent text-lg text-accent-fg">C</span>Coach OS
            </p>
          </div>
          <h1 className="mt-5 font-display text-5xl font-extrabold uppercase leading-none @4xl:text-7xl">
            <span className="block">{m.athlete}</span>
            <span className="block">{many(m.weeks, 'semaine')}, {many(m.sessions.total, 'séance')}.</span>
          </h1>
        </header>

        <dl data-keep className="grid grid-cols-1 gap-y-6 border-y py-6 @md:grid-cols-2 @4xl:grid-cols-4">
          <Tile value={String(m.sessions.total)} label={m.sessions.total > 1 ? 'séances réalisées' : 'séance réalisée'}
            detail={m.sessions.byQuality.map((q) => `${q.count} ${quality(q.quality)}`).join(' · ') || 'aucune sur la période'} />
          <Tile down={(m.medianGain ?? 0) < -0.5} value={m.medianGain === null ? '—' : signed(m.medianGain)} label="de force"
            detail={m.medianGain === null ? 'deux séances d’un même mouvement sont nécessaires' : m.movements.length === 1 ? 'gain du max estimé, sur un seul mouvement' : `gain médian du max estimé, sur ${m.movements.length} mouvements`} />
          <Tile value={h ? `${num(h.peakKg, 0)}\u00a0kg` : '—'} label={h ? h.label : 'max estimé'}
            detail={h ? `meilleur max estimé${h.perHand ? ' par haltère' : ''}, ${h.peakKg > h.startKg ? `contre ${num(h.startKg, 0)}\u00a0kg au départ` : 'atteint au départ'}` : 'pas encore de mouvement comparable'} />
          <Tile value={m.volume.meanTonnes === null ? '—' : `${num(m.volume.meanTonnes)}\u00a0t`} label="soulevées par semaine"
            detail={m.volume.meanTonnes === null ? 'aucune charge saisie' : `moyenne sur ${many(m.volume.weeks.length, 'semaine')}`} />
        </dl>

        <section data-frame className={CARD}>
          <div data-keep="next" className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-5">
            <h2 className={H2}>Progression de force, mouvement par mouvement</h2>
            <p className="text-sm text-slate-500">Max estimé (kg) à chaque séance · trié par gain</p>
          </div>
          {m.movements.length === 0 ? <div data-keep><Empty>Aucun mouvement avec au moins deux séances chargées : la progression s’affichera ici dès la deuxième.</Empty></div> : (
            <div className="space-y-7">
              {groups.map(({ group, list }) => (
                <div key={group ?? 'none'}>
                  <div data-keep="next" className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-3">
                    <h3 className="font-display text-xl font-extrabold uppercase leading-none text-accent-ink">{group ? GROUP_LABEL[group] : 'À classer'}</h3>
                    <p className="text-sm text-slate-500">{many(list.length, 'mouvement')} · gain médian {signed(median(list.map((x) => x.gain))!)}</p>
                  </div>
                  <ul className={`grid grid-cols-1 gap-4 @2xl:grid-cols-2 ${large ? '' : '@4xl:grid-cols-3'}`}>
                    {list.map((x) => <MovementCard key={x.exerciseId} large={large} m={x} from={m.from} to={m.to} pose={x.name ? poses.get(x.name) : undefined} />)}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {noCurve.length > 0 && <div data-keep className="space-y-1 pt-5 text-xs text-slate-500">{noCurve.map((t) => <p key={t}>{t}</p>)}</div>}
        </section>

        <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-2"><Volume m={m} /><Zones m={m} /></div>
        <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-2">
          <Analysis title="Points forts" items={m.strengths} dot="bg-accent" empty="Pas encore assez de séances pour dégager un point fort." />
          <Analysis title="À travailler" items={m.toImprove} dot="bg-orange-800" empty="Rien à signaler sur cette période." />
        </div>

        <Calendar m={m} />

        <section data-keep className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-accent px-8 py-7 text-accent-fg">
          <h2 className={H2}>Prochain bloc</h2>
          <p>{next || 'À définir avec votre coach'}</p>
        </section>

        <footer data-keep className="mt-auto text-[11px] leading-normal text-slate-500">{m.footnotes.join(' ')}</footer>
      </div>
    </article>
  )
}
