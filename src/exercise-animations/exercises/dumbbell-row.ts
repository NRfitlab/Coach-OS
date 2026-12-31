import { exercise, block, dumbbells, lift } from '../engine/kit'

export default exercise({
  name: 'Dumbbell row',
  label: 'Rowing haltère',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps', 'deltoides'],
  start: { y: 8.75, z: -0.8, x: 0.2, tilt: 76, neck: [-10, 0, 0], legL: { foot: [1.5, -1], yaw: 8 }, legR: { ankle: [1.3, 5.25, -3.3], knee: [0, -1, 1], point: 80 }, armR: { hand: [1.7, 4.85, 3.9], elbow: [0.6, 0, -1], palm: 'down', fingers: 'fwd' }, armL: { hang: [0.1], thumb: 'fwd' } },
  ...lift({ armL: { hand: [2.75, 6.75, 1.8], elbow: [0.25, 0.6, -1] } }),
  grip: 0.8,
  props: [...dumbbells(['handL']), block(2.6, 0.8, 11, -1.5, 0.2, 3.8), block(0.5, 3.8, 0.5, -1.5, 4, 0, 'steel'), block(0.5, 3.8, 0.5, -1.5, -3.6, 0, 'steel')],
  view: { az: 58 },
})
