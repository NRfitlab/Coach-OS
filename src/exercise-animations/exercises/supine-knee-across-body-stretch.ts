import { exercise, SUPINE, hold } from '../engine/kit'

export default exercise({
  name: 'Supine knee-across-body stretch',
  label: 'Genou vers l’épaule opposée allongé',
  main: ['fessiers'],
  help: [],
  start: { ...SUPINE, z: 0, legR: { hip: 0, bend: 2, abd: 2 }, legL: { hip: 118, bend: 114, abd: 0, point: 10 }, armL: { hand: ['thighL', 0.9, -3.4, 0.7], elbow: [1, 0, 0] }, armR: { hand: ['shinL', 0.2, -0.5, 0.95], elbow: [1, 0, 0], palm: [0, -0.7, 0.7], fingers: [-1, 0, 0] } },
  ...hold({ roll: 4, legL: { hip: 122, bend: 116, abd: -32 } }),
  view: { az: 44, el: 18 },
})
