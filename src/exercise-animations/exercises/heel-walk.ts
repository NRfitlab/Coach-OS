import { exercise, gait } from '../engine/kit'
import type { Pose } from '../engine/types'

const walk = gait({ step: 2.4, stance: 0.62, seconds: 1.5, lift: 0.5, kick: 0, heel: 0, toe: 0, swing: 12, y: 9.1, bounce: 0.05, tilt: 5 })
const heels = (p?: Pose): Pose => ({ ...p, legL: { ...p?.legL, heel: -26 }, legR: { ...p?.legR, heel: -26 } })

export default exercise({
  name: 'Heel walk',
  label: 'Marche sur les talons',
  main: ['mollets'],
  help: [],
  ...walk,
  start: heels(walk.start),
  steps: walk.steps.map((s) => ({ ...s, to: s.to && heels(s.to) })),
  view: { az: 58 },
})
