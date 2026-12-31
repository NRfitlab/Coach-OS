import { exercise, STAND, circle } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (c: number, s: number): Pose => ({ arms: { up: 78, plane: 14, bend: 8, palm: 'down', wrist: [30 * c, 20 * s] } })

export default exercise({
  name: 'Wrist circles',
  label: 'Cercles de poignet',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, ...at(1, 0) },
  ...circle(at, 2.2),
  grip: 1,
  view: { az: 40, on: ['chest', 0, -0.4, 3.4], half: 4.4 },
})
