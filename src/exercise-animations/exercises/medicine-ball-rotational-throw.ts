import { exercise, sideWall } from '../engine/kit'

export default exercise({
  name: 'Medicine ball rotational throw',
  label: 'Lancer de médecine-ball rotatif',
  main: ['obliques'],
  help: ['fessiers', 'deltoides'],
  start: { y: 8.4, x: 0, z: -0.4, tilt: 14, turn: -34, twist: -26, legL: { foot: [2, 0], yaw: 0 }, legR: { foot: [2, 0], yaw: 14 }, arms: { hand: ['chest', 0.95, -2.2, 2.6], elbow: [1, -0.4, 0], palm: [-1, 0, 0], fingers: [-0.2, 0, 1] } },
  rest: 0.5,
  steps: [{ to: { y: 9, x: 1.1, z: -0.2, tilt: 6, turn: 46, twist: 26, legL: { foot: [2, 0], yaw: 40 }, legR: { foot: [2, 0], yaw: -40, heel: 42 }, armL: { hand: ['chest', 1.2, -0.4, 4.6], elbow: [1, -0.4, 0], palm: [-1, 0, 0.5], fingers: [0, 0, 1] }, armR: { hand: ['chest', 0.7, -0.4, 5.2], elbow: [1, -0.4, 0], palm: [-0.4, 0, 1], fingers: [0, 0.8, 0.6] } }, in: 0.55, ease: 'push' }, { to: { y: 9, x: 1.1, z: -0.2, tilt: 5, turn: 46, twist: 28, legL: { foot: [2, 0], yaw: 40 }, legR: { foot: [2, 0], yaw: -40, heel: 44 }, arms: { hand: ['chest', 0.95, -0.4, 4.9], elbow: [1, -0.4, 0], palm: [-0.8, 0, 0.6], fingers: [0, 0.4, 1] } }, in: 0.3, ease: 'linear', effort: 0.7 }, { to: { y: 8.9, x: 1, z: -0.2, tilt: 8, turn: 40, twist: 22, legL: { foot: [2, 0], yaw: 36 }, legR: { foot: [2, 0], yaw: -34, heel: 34 }, arms: { hand: ['chest', 0.95, -0.7, 4.2], elbow: [1, -0.4, 0], palm: [-1, 0, 0], fingers: [0, 0.2, 1] } }, in: 0.35, ease: 'linear', effort: 0.4 }, { in: 0.9 }],
  props: [{ shape: 'sphere', size: [0.95], at: 'hands', material: 'dark', path: [null, null, [10.4, 11.4, 1.6], null, null] }, ...sideWall(11.4, 8)],
  view: { az: 20 },
})
