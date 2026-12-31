import { exercise, gait } from '../engine/kit'
import type { Pose } from '../engine/types'

const walk = gait({ step: 2.6, stance: 0.62, seconds: 1.7, lift: 0.5, kick: 6, heel: 4, toe: 14, swing: 12, y: 9.1, bounce: 0.06 })
const edge = (p?: Pose): Pose => ({ ...p, legL: { ...p?.legL, invert: 20, yaw: 0 }, legR: { ...p?.legR, invert: 20, yaw: 0 } })

export default exercise({
  name: 'Outside edge foot walk',
  label: 'Marche sur les bords externes du pied',
  main: ['mollets'],
  help: [],
  ...walk,
  start: edge(walk.start),
  steps: walk.steps.map((s) => ({ ...s, to: s.to && edge(s.to) })),
  view: { az: 24, on: [0, 3.4, 0], half: 4.6 },
})
