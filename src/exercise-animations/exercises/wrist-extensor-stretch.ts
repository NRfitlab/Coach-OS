import { exercise, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Wrist extensor stretch',
  label: 'Étirement des extenseurs du poignet',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, armR: { up: 78, plane: -24, bend: 2, palm: 'down', wrist: [6, 0] }, armL: { hand: ['handR', -0.66, -0.27, 0.76], elbow: [1, -0.6, 0], palm: [0, -1, -0.2], fingers: [-1, -0.3, 0] } },
  ...hold({ armR: { up: 78, plane: -24, bend: 2, palm: 'down', wrist: [72, 0] }, armL: { hand: ['handR', -0.66, -0.27, 0.76], elbow: [1, -0.6, 0], palm: [0, -0.2, -1], fingers: [-1, -0.3, 0] } }),
  grip: 0.2,
  view: { az: -30, on: ['chest', 0.4, -0.2, 2.6], half: 4.8 },
})
