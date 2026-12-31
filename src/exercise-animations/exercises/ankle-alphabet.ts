import { exercise, chair, sit } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (point: number, invert: number): Pose => ({ legL: { point, invert } })

export default exercise({
  name: 'Ankle alphabet',
  label: 'Alphabet avec la cheville',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { hip: 96, bend: 34, abd: 2, point: 6 } },
  rest: 0.2,
  steps: [at(34, 18), at(-14, 0), at(34, -18), at(12, -10), at(12, 14), at(-14, 16), at(26, 20), at(34, -4), at(8, -20)].map((to) => ({ to, in: 0.5, hold: 0.06, effort: 0.8 })).concat({ to: at(6, 0), in: 0.6, hold: 0, effort: 0.3 }),
  props: chair(),
  view: { az: 46, on: ['shinL', 0, -2.6, 0.4], half: 3.6 },
})
