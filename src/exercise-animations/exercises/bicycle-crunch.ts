import { exercise, loop, SUPINE } from '../engine/kit'
import type { Arm, Pose } from '../engine/types'

const arm: Arm = { hand: ['head', 0.95, 0.7, 0.1], elbow: [1, 0.35, 0] }
/** p : 0 genou droit ramené, 0,5 genou gauche. Le buste tourne vers le genou plié. */
const at = (p: number): Pose => {
  const c = Math.cos(2 * Math.PI * p), leg = (k: number) => ({ hip: 62 + 40 * k, bend: 58 + 50 * k, abd: 0, point: 24 })
  return { twist: -30 * c, side: -4 * c, legR: leg(c), legL: leg(-c) }
}

export default exercise({
  name: 'Bicycle crunch',
  label: 'Crunch vélo',
  main: ['obliques', 'abdominaux'],
  help: ['quadriceps'],
  start: { ...SUPINE, on: undefined, y: 1.1, z: 0, tilt: -90, bend: 38, neck: [12, 0, 0], arms: arm, ...at(0) },
  ...loop(Array.from({ length: 11 }, (_, i) => at((i + 1) / 12)), 2.6),
  view: { az: 66, el: 14 },
})
