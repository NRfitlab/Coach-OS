import { exercise, CROSSED, sway, wall } from '../engine/kit'

export default exercise({
  name: 'Thoracic ball massage',
  label: 'Auto-massage thoracique à la balle',
  main: ['hautdos'],
  help: [],
  start: { y: 8.9, z: 0, tilt: -5, legs: { foot: [1.4, 1.9], yaw: 8 }, arms: CROSSED },
  ...sway({ y: 9.1 }, { y: 7.9 }, 1.4, 0.2),
  props: [...wall(-1.75), { shape: 'sphere', size: [0.38], at: ['chest', 0.75, -0.2, -0.95], material: 'accent' }],
  view: { az: 72 },
})
