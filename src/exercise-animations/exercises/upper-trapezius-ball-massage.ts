import { exercise, sway, wall } from '../engine/kit'

export default exercise({
  name: 'Upper trapezius ball massage',
  label: 'Auto-massage du trapèze supérieur à la balle',
  main: ['hautdos'],
  help: [],
  start: { y: 8.9, z: 0, tilt: -5, legs: { foot: [1.4, 1.9], yaw: 8 }, arms: { up: 10, plane: 60, bend: 14 } },
  ...sway({ y: 9.1 }, { y: 8.1 }, 1.3, 0.2),
  props: [...wall(-1.8), { shape: 'sphere', size: [0.38], at: ['chest', 1.15, 1.2, -0.92], material: 'accent' }],
  view: { az: 66 },
})
