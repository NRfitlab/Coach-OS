import { exercise, RELAX, sway, wall } from '../engine/kit'

export default exercise({
  name: 'Posterior shoulder ball massage',
  label: 'Auto-massage de l’arrière de l’épaule à la balle',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { y: 8.9, z: 0, tilt: -5, turn: -26, legs: { foot: [1.4, 1.9], yaw: 8 }, armR: { hand: [-1.6, 12.6, 3], elbow: [0.6, -1, 0.4], palm: 'back', fingers: 'in' }, armL: RELAX },
  ...sway({ y: 9.1 }, { y: 8.1 }, 1.4, 0.2),
  props: [...wall(-2.25), { shape: 'sphere', size: [0.38], at: ['chest', -1.9, 1, -0.7], material: 'accent' }],
  view: { az: -52 },
})
