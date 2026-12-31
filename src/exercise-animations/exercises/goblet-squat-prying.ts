import { exercise, GOBLET, SQUAT, upright } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (x: number, k: number): Pose => ({ depth: 1.06, x, tilt: 28, legL: { knee: [0.6 + k, 0, 1] }, legR: { knee: [0.6 - k, 0, 1] } })

export default exercise({
  name: 'Goblet squat prying',
  label: 'Squat gobelet avec ouverture des genoux',
  main: ['adducteurs', 'fessiers'],
  help: ['quadriceps'],
  start: { ...SQUAT, ...GOBLET, legL: { foot: [2.3, 0], yaw: 24, knee: [0.45, 0, 1] }, legR: { foot: [2.3, 0], yaw: 24, knee: [0.45, 0, 1] } },
  rest: 0.5,
  steps: [{ to: at(0, 0), in: 2, hold: 0.2 }, { to: at(0.7, 0.1), in: 0.9, hold: 0.3 }, { to: at(-0.7, -0.1), in: 1.3, hold: 0.3 }, { to: at(0.7, 0.1), in: 1.3, hold: 0.3 }, { to: at(0, 0), in: 0.8, hold: 0.1 }, { in: 1.6 }],
  grip: -1, load: 0.25,
  props: upright([0, -1, 0]),
})
