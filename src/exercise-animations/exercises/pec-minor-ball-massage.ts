import { exercise, RELAX, sway, wall } from '../engine/kit'

export default exercise({
  name: 'Pec minor ball massage',
  label: 'Auto-massage du petit pectoral à la balle',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { y: 8.9, z: 0, tilt: 7, turn: 0, legs: { foot: [1.4, -1.6], yaw: 8 }, neck: [0, 0, 40], arms: RELAX },
  ...sway({ y: 9.1 }, { y: 8.2 }, 1.4, 0.2),
  props: [...wall(3.15), { shape: 'sphere', size: [0.38], at: ['chest', -1.5, 0.5, 1.75], material: 'accent' }],
  view: { az: -78 },
})
