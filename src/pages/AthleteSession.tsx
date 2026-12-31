import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { SessionBlocks, SessionHeader } from '../components/SessionBlocks'
import { fetchSession, SessionError, type Session, type SessionErrorKind } from '../session/api'
import {
  flush,
  getSyncStatus,
  loadCachedSession,
  overlay,
  queueFinal,
  saveCachedSession,
  usePending,
  useOnline,
  useSyncStatus,
  type Final,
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

const RPE_OPTIONS = Array.from({ length: 19 }, (_, i) => 1 + i * 0.5)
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
    <div role="status" className="sticky top-0 z-10 -mx-4 space-y-1 border-b bg-amber-100 px-4 py-2 text-sm text-amber-900">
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

function FinalPanel(props: {
  token: string
  assignment: Session['assignment']
  hasSets: boolean
  pendingFinal: Final | undefined
  onQueued: () => void
}) {
  const { token, assignment, hasSets, pendingFinal, onQueued } = props
  const done = assignment.status === 'completed' || pendingFinal?.complete === true
  const [rpe, setRpe] = useState(() => {
    const v = pendingFinal?.sessionRpe ?? assignment.sessionRpe
    return v !== null && v !== undefined ? String(v) : ''
  })
  const [comment, setComment] = useState(() => pendingFinal?.comment ?? assignment.comment ?? '')
  const [submitted, setSubmitted] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  function submit() {
    if (rpe === '') {
      setLocalError('Indiquez le RPE de la séance.')
      return
    }
    if (!hasSets) {
      setLocalError('Validez au moins une série avant de terminer.')
      return
    }
    setLocalError(null)
    queueFinal(token, {
      sessionRpe: Number(rpe),
      comment: comment.trim() === '' ? null : comment.trim(),
      complete: assignment.status !== 'completed',
    })
    setSubmitted(true)
    onQueued()
  }

  return (
    <section className="space-y-3 rounded-lg border-2 border-slate-900 p-3">
      <h2 className="text-lg font-semibold">{done ? 'Séance terminée' : 'Terminer la séance'}</h2>
      <label className="flex flex-col gap-1 text-sm text-slate-600">
        RPE de la séance (1 à 10)
        <select
          className="h-11 rounded-md border bg-white px-2 text-base text-slate-900"
          value={rpe}
          onChange={(e) => setRpe(e.target.value)}
        >
          <option value="">Choisir</option>
          {RPE_OPTIONS.map((v) => (
            <option key={v} value={String(v)}>{String(v).replace('.', ',')}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-600">
        Commentaire pour le coach
        <textarea
          className="min-h-24 rounded-md border bg-white p-2 text-base text-slate-900"
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      <button
        type="button"
        onClick={submit}
        className="h-12 w-full rounded-md bg-slate-900 text-base font-medium text-white"
      >
        {done ? 'Mettre à jour' : 'Terminer la séance'}
      </button>
      {pendingFinal ? (
        <p className="text-sm text-amber-700">Enregistré sur ce téléphone, envoi en attente.</p>
      ) : (
        submitted && <p className="text-sm text-green-700">Enregistré.</p>
      )}
      {localError && <p role="alert" className="text-sm text-red-600">{localError}</p>}
    </section>
  )
}

function SessionView({ token, data }: { token: string; data: Session }) {
  const qc = useQueryClient()
  const { assignment, snapshot, sets, images } = data
  const pending = usePending(token)
  const status = useSyncStatus()
  const online = useOnline()
  const merged = useMemo(() => overlay(sets, pending), [sets, pending])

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
  const statusLabel = done ? 'Terminée' : assignment.status === 'in_progress' || merged.rows.length > 0 ? 'En cours' : 'À faire'

  return (
    <main className="mx-auto max-w-md space-y-6 p-4 pb-16">
      <SyncBanner pending={pending} status={status} online={online} />
      <SessionHeader snapshot={snapshot} scheduledOn={assignment.scheduledOn}>
        <p className="text-sm text-slate-500">
          {statusLabel} · {merged.rows.length} série{merged.rows.length > 1 ? 's' : ''} validée
          {merged.rows.length > 1 ? 's' : ''}
        </p>
      </SessionHeader>

      <SessionBlocks
        token={token}
        snapshot={snapshot}
        images={images}
        sets={merged.rows}
        states={merged.states}
        onQueued={runFlush}
      />

      <FinalPanel
        token={token}
        assignment={assignment}
        hasSets={merged.rows.length > 0}
        pendingFinal={pending.final}
        onQueued={runFlush}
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

  if (q.isError) {
    const kind: SessionErrorKind = q.error instanceof SessionError ? q.error.kind : 'server'
    const m = MESSAGES[kind]
    return (
      <main className="mx-auto max-w-md p-6">
        <h1 className="font-display text-2xl font-bold">{m.title}</h1>
        <p role="alert" className="mt-2 text-slate-600">{m.text}</p>
      </main>
    )
  }

  return <SessionView token={token} data={q.data} />
}