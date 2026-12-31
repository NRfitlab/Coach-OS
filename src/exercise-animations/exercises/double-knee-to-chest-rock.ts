import { exercise, SUPINE, circle } from '../engine/kit'

export default exercise({
  name: 'Double knee-to-chest rock',
  label: 'Balancier genoux à la poitrine',
  main: ['erecteurs'],
  help: ['fessiers'],
  start: { ...SUPINE, z: 0, tilt: -98, bend: 22, neck: [10, 0, 0], legs: { hip: 122, bend: 128, abd: 6, point: 10 }, arms: { hand: ['shinL', 0.3, -0.9, 0.8], elbow: [1, 0, 0], fingers: [-1, 0.2, 0], palm: [0, -0.7, 0.7] } },
  ...circle((c, s) => ({ tilt: -98 - 9 * s, roll: 7 * (1 - c) * s }), 4.2),
  view: { az: 66, el: 10 },
})
