// Fil séparé : prépare les animations sans jamais bloquer l'écran ni le défilement.
import { readBody } from './body'
import { makePrepare, type Prepare } from './prepare'
import type { Exercise } from './types'

export type Ask = { body: ArrayBuffer } | { id: number; ex: Exercise } | { cancel: number }
const scope = self as unknown as { onmessage: (e: MessageEvent<Ask>) => void; postMessage(m: unknown, move?: Transferable[]): void }
const cancelled = new Set<number>()
const breath = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r() }; c.port2.postMessage(0) })
let prepare: Prepare | undefined, queue: Promise<void> = Promise.resolve()

scope.onmessage = ({ data }) => {
  if ('body' in data) { prepare = makePrepare(readBody(data.body)); return }
  if ('cancel' in data) { cancelled.add(data.cancel); return }
  const { id, ex } = data
  queue = queue.then(async () => {
    const dead = () => cancelled.has(id)
    try {
      const done = dead() ? null : await prepare!(ex, breath, dead)
      scope.postMessage({ id, done }, done ? [done.track.buffer, done.normal.buffer, ...done.folds.map((f) => f.buffer)] : [])
    } catch (e) { scope.postMessage({ id, error: String(e) }) }
    cancelled.delete(id)
  })
}
