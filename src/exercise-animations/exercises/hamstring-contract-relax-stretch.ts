import { exercise, SUPINE, link } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (hip: number, y: number, z: number): Pose => ({ legL: { hip, bend: 4, abd: 0, point: -4 }, arms: { hand: [0.7, y, z], elbow: [1, -0.4, -0.3], thumb: 'up' } })

export default exercise({
  name: 'Hamstring contract-relax stretch',
  label: 'Ischio-jambiers en contracté-relâché',
  main: ['ischios'],
  help: ['fessiers'],
  start: { ...SUPINE, z: 0, ...at(74, 5.3, 0.2) },
  rest: 0.8,
  steps: [{ to: at(70, 5.3, 0.5), in: 0.7, hold: 2, effort: 1 }, { to: at(76, 5.3, 0), in: 0.6, hold: 0.4, effort: 0.2 }, { to: at(92, 5.1, -1), in: 1.2, hold: 1.8, effort: 0.6 }, { in: 1, effort: 0.2 }],
  grip: 1,
  props: [link('handL', ['footL', 0.42, -0.45, 0.6], 'strap'), link('handR', ['footL', -0.42, -0.45, 0.6], 'strap'), link(['footL', 0.42, -0.45, 0.6], ['footL', -0.42, -0.45, 0.6], 'strap')],
  view: { az: 70 },
})
