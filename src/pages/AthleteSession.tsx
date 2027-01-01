import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchSession, SessionError, type Session, type SessionErrorKind, type SetInput, type SetRow } from '../session/api'
import FinalPanel from '../session/FinalPanel'
import { viewOf } from '../session/guide/model'
import ProgrammeGuide from '../session/guide/ProgrammeGuide'
import {
  flush,
  getSyncStatus,
  loadCachedSession,
  overlay,
  queueSet,
  saveCachedSession,
  toRow,
  usePending,
  useOnline,
  useSyncStatus,
  type Pending,
  type SyncStatus,
} from '../session/offline'

const MESSAGES: Record<SessionErrorKind, { title: string; text: string }> = {
  expired: { title: 'Lien inactif', text: 'Ce lien n’est plus actif. Demandez-en un nouveau à votre coach.' },
  unknown: { title: 'Lien inconnu', text: 'Ce lien n’existe pas. Vérifiez qu’il est complet ou demandez-en un nouveau à votre coach.' },
  invalid: { title: 'Lien invalide', text: 'Ce lien est incomplet. Demandez-en un nouveau à votre coach.' },
  network: { title: 'Connexion impossible', text: 'Vérifiez votre connexion, puis rechargez la page.' },
  server: { title: 'Erreur', text: 'La séance ne peut pas être chargée pour le moment. Réessayez dans quelques minutes.' },
}

function SyncBanner(props: { pending: Pending; status: SyncStatus; online: boolean }) {
  const { pending, status, online } = props
  const n = Object.keys(pending.sets).length + (pending.final ? 1 : 0)
  const rejected = Object.keys(pending.rejected ?? {}).length
  let text: string | null = null
  if (status.state === 'closed') {
    text = `Lien clos : ${n} élément${n > 1 ? 's' : ''} non envoyé${n > 1 ? 's' : ''}. Contactez votre coach.`
  } else if (status.state === 'error') {
    text = status.message ?? 'Envoi refusé par le serveur.'
  } else if (!online) {
    text = n > 0 ? `Hors ligne · ${n} à envoyer` : 'Hors ligne'
  } else if (status.state === 'offline') {
    text = `Envoi impossible pour le moment · ${n} à envoyer`
  } else if (status.state === 'sending') {
    text = 'Envoi en cours…'
  } else if (n > 0) {
    text = `${n} à envoyer`
  }
  if (!text && rejected === 0) return null
  return (
    <div role="status" className="sticky top-0 z-20 space-y-1 border-b bg-amber-100 px-4 py-2 text-sm text-amber-900">
      {text && <p>{text}</p>}
      {rejected > 0 && (
        <p>
          {rejected} série{rejected > 1 ? 's' : ''} refusée{rejected > 1 ? 's' : ''} par le serveur : vérifiez les
          valeurs et validez à nouveau.
        </p>
      )}
    </div>
  )
}

const keyOf = (s: { lineId: string; setIndex: number }) => `${s.lineId}:${s.setIndex}`
const sameSet = (a: SetRow, b: SetRow) =>
  (['lineId', 'setIndex', 'reps', 'loadKg', 'rpe', 'durationS', 'distanceM', 'note'] as const).every((k) => a[k] === b[k])

function SessionView({ token, data, loading, onReload }: { token: string; data: Session; loading: boolean; onReload: () => void }) {
  const qc = useQueryClient()
  const { assignment, snapshot, sets, sheets } = data
  const pending = usePending(token)
  const status = useSyncStatus()
  const online = useOnline()
  // Séries saisies ici et pas encore relues du serveur : sans elles, une série envoyée disparaîtrait le temps de la relecture.
  const [own, setOwn] = useState<Record<string, SetRow>>({})
  useEffect(() => {
    setOwn((o) => Object.fromEntries(Object.entries(o).filter(([, r]) => !sets.some((s) => sameSet(s, r)))))
  }, [sets])
  const merged = useMemo(() => {
    const rows = new Map(sets.map((s) => [keyOf(s), s]))
    for (const [k, r] of Object.entries(own)) rows.set(k, r)
    return overlay([...rows.values()], pending)
  }, [sets, own, pending])
  const view = useMemo(() => viewOf(snapshot, assignment.scheduledOn), [snapshot, assignment.scheduledOn])

  // Le guide est une entrée d'historique : le bouton retour du téléphone ramène au programme, sans quitter la séance.
  const location = useLocation(), navigate = useNavigate()
  const guide = (location.state as { guide?: boolean } | null)?.guide === true
  const onGuide = (v: boolean) => {
    if (v === guide) return
    if (v) void navigate(location, { state: { guide: true } })
    else void navigate(-1)
  }

  const runFlush = useCallback(() => {
    void flush(token).then((sent) => {
      if (sent) void qc.invalidateQueries({ queryKey: ['athlete-session', token] })
    })
  }, [token, qc])

  useEffect(() => {
    runFlush()
    const onVisible = () => {
      if (document.visibilityState === 'visible') runFlush()
    }
    const id = window.setInterval(() => {
      const s = getSyncStatus().state
      if (s !== 'closed' && s !== 'error') runFlush()
    }, 20000)
    window.addEventListener('online', runFlush)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('online', runFlush)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [runFlush])

  const done = assignment.status === 'completed' || pending.final?.complete === true
  const save = (list: SetInput[]) => {
    for (const x of list) queueSet(token, x)
    setOwn((o) => ({ ...o, ...Object.fromEntries(list.map((x) => [keyOf(x), toRow(x)])) }))
    runFlush()
  }
  const isRefused = (r: SetRow) => merged.states[keyOf(r)] === 'rejected'

  return (
    <main>
      <SyncBanner pending={pending} status={status} online={online} />
      <ProgrammeGuide
        view={view}
        sheets={sheets ?? {}}
        sheetsState={sheets ? 'ready' : loading ? 'loading' : 'error'}
        onRetrySheets={onReload}
        sets={merged.rows.filter((r) => !isRefused(r))}
        refused={merged.rows.filter(isRefused)}
        onSave={save}
        done={done}
        guide={guide}
        onGuide={onGuide}
        toTop={() => window.scrollTo(0, 0)}
        end={
          <FinalPanel
            token={token}
            assignment={assignment}
            hasSets={merged.rows.length > 0}
            pendingFinal={pending.final}
            onQueued={runFlush}
          />
        }
      />
    </main>
  )
}

export default function AthleteSession() {
  const { token } = useParams<{ token: string }>()
  const q = useQuery({
    queryKey: ['athlete-session', token],
    queryFn: async () => {
      const t = token ?? ''
      try {
        const s = await fetchSession(t)
        saveCachedSession(t, s)
        return s
      } catch (e) {
        if (e instanceof SessionError && e.kind === 'network') {
          const cached = loadCachedSession(t)
          if (cached) return cached
        }
        throw e
      }
    },
    enabled: !!token,
    retry: false,
    networkMode: 'always',
  })

  if (!token || q.isPending) {
    return <p className="p-6 text-slate-500">Chargement…</p>
  }

  const kind: SessionErrorKind = q.error instanceof SessionError ? q.error.kind : 'server'
  // Une relecture qui échoue (panne passagère) ne doit pas effacer la séance déjà à l'écran.
  if (q.isError && !(q.data && (kind === 'server' || kind === 'network'))) {
    const m = MESSAGES[kind]
    return (
      <main className="mx-auto max-w-md p-6">
        <h1 className="font-display text-2xl font-bold">{m.title}</h1>
        <p role="alert" className="mt-2 text-slate-600">{m.text}</p>
      </main>
    )
  }

  return <SessionView token={token} data={q.data} loading={q.isFetching} onReload={() => void q.refetch()} />
}