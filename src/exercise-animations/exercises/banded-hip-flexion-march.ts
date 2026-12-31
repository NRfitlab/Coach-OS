import { exercise, link, sides, STAND } from '../engine/kit'
import type { Arm } from '../engine/types'

const run = (up: number): Arm => ({ up, plane: 6, bend: 82, turn: -8 })

export default exercise({
  name: 'Banded hip flexion march',
  label: 'Montée de genou contre bande',
  main: ['quadriceps', 'abdominaux'],
  help: [],
  start: { ...STAND, y: 9.18, legs: { foot: [0.95, 0], yaw: 3 }, arms: run(6) },
  ...sides({ y: 9.2, x: -0.5, legL: { hip: 92, bend: 92, abd: 0, point: -8 }, armR: run(44), armL: run(-26) }, { go: 0.9, hold: 0.5, back: 1.1, rest: 0.35 }),
  grip: 0.7,
  props: [link(['footL', 0, -0.1, 1], ['footR', 0, -0.1, 1], 'band', 0.17), link(['footL', 0, -0.1, 0.6], ['footR', 0, -0.1, 0.6], 'band', 0.17)],
  view: { az: 54 },
})
