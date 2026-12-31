import { exercise, ACROSS, through } from '../engine/kit'
import type { Arm } from '../engine/types'

const low: Arm = { hand: [3.7, 0.6, 6], elbow: [0, 0.8, -1], palm: 'up', fingers: 'fwd' }

export default exercise({
  name: 'Thoracic open book',
  label: 'Livre ouvert thoracique',
  main: ['hautdos'],
  help: ['obliques'],
  start: { ...ACROSS, tilt: 0, side: -8, neck: [0, 0, 0], legs: { hip: 88, bend: 90, abd: 0, point: 10 }, armR: low, armL: { hand: [-3.8, 1.5, 5.9], elbow: [-0.6, 1, -0.3], palm: 'down', fingers: 'fwd' } },
  ...through({ twist: 34, neck: [0, 0, 20], armL: { hand: [-4.4, 8.4, 0.6], elbow: [-0.6, 0.2, -1], palm: 'fwd', fingers: 'up' } }, { twist: 78, side: 2, neck: [0, 0, 34], armL: { hand: [-4.6, 0.9, -7], elbow: [0, -1, 0.2], palm: 'up', fingers: 'back' } }, { go: 2.6, hold: 1.2, back: 2.4 }),
  view: { az: 10, el: 34 },
})
