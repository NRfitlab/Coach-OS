import { exercise, STAND } from '../engine/kit'

export default exercise({
  name: 'Medicine ball slam',
  label: 'Lancer de médecine-ball au sol',
  main: ['abdominaux', 'dorsaux'],
  help: ['deltoides'],
  start: { ...STAND, y: 9.3, legs: { foot: [1.8, 0], yaw: 10, heel: 0 }, arms: { hand: ['chest', 0.95, -0.6, 2.6], elbow: [1, -0.8, 0], palm: [-1, 0, 0], fingers: [-0.2, 0.2, 1] } },
  rest: 0.3,
  steps: [{ to: { y: 9.9, tilt: -6, legs: { foot: [1.8, 0], yaw: 10, heel: 32 }, arms: { hand: [0.95, 18.6, 1.4], elbow: [1, 0.2, 0.4], palm: [-1, 0, 0], fingers: [-0.2, 1, -0.2], flex: 8 } }, in: 0.7, hold: 0.1, effort: 0.5 }, { to: { y: 9.1, tilt: 20, bend: 6, arms: { hand: [0.95, 15.6, 6.4], elbow: [1, 0.1, 0], palm: [-1, 0, 0], fingers: [-0.2, 0.2, 1], flex: 8 } }, in: 0.24, ease: 'push' }, { to: { y: 8.4, tilt: 40, bend: 10, arms: { hand: [0.95, 11.2, 6.2], elbow: [1, 0.1, -0.4], palm: [-1, 0, 0], fingers: [-0.2, -0.6, 1], flex: 8 } }, in: 0.18, ease: 'linear' }, { to: { y: 7.6, tilt: 52, bend: 12, arms: { hand: [1.35, 7.6, 4.2], elbow: [1, 0.1, -0.4], palm: [-1, 0, 0], fingers: [-0.2, -1, 0.5], flex: 8 } }, in: 0.2, hold: 0.25, ease: 'land', effort: 0.7 }, { to: { y: 5.9, tilt: 86, bend: 18, arms: { hand: [0.95, 1.3, 5.4], elbow: [0.7, 0.3, -0.7], palm: [-1, 0, 0], fingers: [-0.2, -1, 0.5] } }, in: 0.5, hold: 0.1, effort: 0.5 }, { to: { y: 7.8, tilt: 50, bend: 12, arms: { hand: ['chest', 0.95, -0.9, 5.2], elbow: [1, -0.3, -0.5], palm: [-1, 0, 0], fingers: [-0.2, -0.8, 0.6] } }, in: 0.5, ease: 'push', effort: 0.4 }, { in: 0.6, ease: 'land' }],
  props: [{ shape: 'sphere', size: [1], at: 'hands', material: 'dark', path: [null, null, null, null, [0, 1, 5.4], [0, 1, 5.4], null, null] }],
  view: { az: 58 },
})
