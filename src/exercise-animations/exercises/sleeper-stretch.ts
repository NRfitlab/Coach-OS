import { exercise, ACROSS, hold } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (y: number, x: number): Pose => ({ armR: { hand: [x, y, 2.9], elbow: [0, -0.15, 1], palm: [1, 0, 0], fingers: 'up' }, armL: { hand: [-x + 0.3, y + 0.5, 3.1], elbow: [0, 1, 0.6], palm: 'down', fingers: [0.6, -1, 0.3] } })

export default exercise({
  name: 'Sleeper stretch',
  label: 'Étirement du dormeur',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...ACROSS, tilt: 0, side: -13.5, neck: [0, 0, 0], legs: { hip: 40, bend: 66, abd: 0, point: 10 }, ...at(3.9, 4.6) },
  ...hold(at(2.5, 2.3)),
  view: { az: 8, el: 26 },
})
