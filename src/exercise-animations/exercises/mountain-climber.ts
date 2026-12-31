import { exercise, floor, loop } from '../engine/kit'
import type { Leg, Pose } from '../engine/types'

/** Cycle d'une jambe : 0 tendue derrière, 0,5 genou sous la poitrine. Le pied reste au ras du sol. */
const leg = (p: number): Leg => { const c = (1 - Math.cos(2 * Math.PI * p)) / 2; return { foot: [0.95, -9.1 + 6.5 * c], h: 0.75 * Math.sqrt(c), heel: 68 + 16 * c, yaw: 0, knee: [0.05, -0.6, 1] } }
const at = (p: number): Pose => ({ y: 4.45 + 0.12 * Math.cos(4 * Math.PI * p), z: 0.1, tilt: 75, neck: [-6, 0, 0], turn: 2 * Math.cos(2 * Math.PI * p), legL: leg(p), legR: leg(p + 0.5), arms: floor(2.1, 5) })

export default exercise({
  name: 'Mountain climber',
  label: 'Grimpeur (mountain climber)',
  main: ['abdominaux', 'quadriceps'],
  help: ['deltoides'],
  start: at(0),
  ...loop(Array.from({ length: 11 }, (_, i) => at((i + 1) / 12)), 1.2),
  grip: -1,
  view: { az: 68, el: 9 },
})
