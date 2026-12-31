import { RELAX, exercise } from '../engine/kit'

const hug = { elbow: [1, 0, -0.2], palm: [-0.4, 0.6, -0.6], fingers: [-0.8, 0, 0.5] } as const

export default exercise({
  name: 'Sandbag over shoulder',
  label: 'Sac de sable par-dessus l’épaule',
  main: ['fessiers', 'hautdos'],
  help: ['ischios', 'biceps'],
  start: { y: 5.2, tilt: 66, bend: 8, legs: { foot: [2.4, 0], yaw: 18, heel: 0 }, arms: { hand: [1.3, 1, 3.4], ...hug } },
  rest: 0.7,
  steps: [{ to: { y: 6.2, tilt: 40, bend: 10, arms: { hand: [1.3, 6.8, 3.5], ...hug } }, in: 1.1, hold: 0.35, effort: 0.7 }, { to: { y: 9.8, z: -0.3, tilt: -6, legs: { foot: [2.4, 0], yaw: 18, heel: 26 }, arms: { hand: [1.2, 12.3, 2.7], elbow: [1, -0.4, 0], palm: [-0.4, 0.6, -0.6], fingers: [-0.8, 0.3, 0.5] } }, in: 0.5, via: true, ease: 'push' }, { to: { y: 9.1, z: -0.4, x: 0.2, tilt: -4, side: -6, legs: { foot: [2.4, 0], yaw: 18, heel: 0 }, armL: { hand: [2.6, 15.4, 1.7], elbow: [1, -0.7, 0.4], palm: [0, -0.5, -1], fingers: [0, 1, -0.4] }, armR: { hand: [-0.9, 14.2, 2.8], elbow: [0.5, -1, 0.4], palm: [0, 0.2, -1], fingers: [0.4, 1, 0] } }, in: 0.45, hold: 0.35, ease: 'land' }, { to: { y: 9.1, z: -0.4, tilt: 4, armL: { hand: [2.4, 15.4, 2.4], elbow: [1, -0.7, 0.4], palm: [0, -0.5, -1], fingers: [0, 1, -0.4] }, armR: { hand: [0.4, 13.4, 3.2], elbow: [0.5, -1, 0.4], palm: [0, 0.2, -1], fingers: [0.4, 1, 0] } }, in: 0.45, hold: 0.5, effort: 0.3 }, { to: { y: 9.1, z: -0.2, tilt: 8, arms: RELAX }, in: 0.7, effort: 0.2 }, { in: 1, effort: 0.3 }],
  props: [{ shape: 'cylinder', size: [0.95, 4.2], at: [0, 1, 3.6], material: 'wood', path: [[0, 1, 3.6], [0, 6.9, 4], [0.6, 12.9, 3.2], [2, 15.9, 0.6], [2.4, 0.95, -5], [6.2, 0.95, -0.6], [0, 1, 3.6]] }],
  view: { az: 56 },
})
