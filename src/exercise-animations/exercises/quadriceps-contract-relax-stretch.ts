import { link, exercise, PRONE } from '../engine/kit'
import type { Pose } from '../engine/types'

const held = (bend: number): Pose => ({ legL: { hip: -14, bend, abd: 0, point: 58 }, armL: { hand: ['footL', 0, 0.45, 1.3], elbow: [1, 0.6, 0], thumb: 'in' } })

export default exercise({
  name: 'Quadriceps contract-relax stretch',
  label: 'Quadriceps en contracté-relâché',
  main: ['quadriceps'],
  help: [],
  start: { ...PRONE, side: 10, legR: { hip: 0, bend: 0, abd: 2, point: 70 }, ...held(150) },
  rest: 0.8,
  steps: [{ to: held(147), in: 0.7, hold: 2, effort: 1 }, { to: held(150), in: 0.6, hold: 0.4, effort: 0.2 }, { to: held(156), in: 1.2, hold: 1.8, effort: 0.6 }, { in: 1, effort: 0.2 }],
  grip: 0.8,
  props: [link('handL', ['footL', 0, 0.35, 0.7], 'band')],
  view: { az: 66, el: 10 },
})
