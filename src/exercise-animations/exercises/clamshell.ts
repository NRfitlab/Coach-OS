import { exercise, ACROSS, lift } from '../engine/kit'

export default exercise({
  name: 'Clamshell',
  label: 'Coquillage',
  main: ['fessiers'],
  help: [],
  start: { ...ACROSS, tilt: 0, side: -9, legs: { hip: 48, bend: 86, abd: 0, point: 10 }, armR: { hand: ['head', -0.9, 0.6, 0.6], elbow: [0, 0, 1], palm: 'up', fingers: [-1, 0, 0] }, armL: { hand: [-2.4, 0.02, 2.9], elbow: [0.4, 1, 0], palm: 'down', fingers: [-1, 0, 0.4] } },
  ...lift({ legL: { ankle: [6.3, 2.45, 0.5], knee: [0, 1, 0.75], point: 10 } }, { hold: 0.7 }),
  view: { az: 6, el: 40 },
})
