import { exercise, RELAX, STAND, block, hold } from '../engine/kit'

export default exercise({
  name: 'Doorway pec stretch',
  label: 'Étirement des pectoraux dans un encadrement de porte',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { ...STAND, x: 0, z: -0.4, armR: { hand: [4.7, 16, 1.4], elbow: [0.2, -1, -0.2], palm: 'fwd', fingers: 'up' }, armL: RELAX, legL: { foot: [1.2, 0.4], yaw: 4 }, legR: { foot: [1.2, -0.4], yaw: 4 } },
  ...hold({ z: 1.4, y: 8.9, turn: 26, legL: { foot: [1.2, 3.2], yaw: 4 }, legR: { foot: [1.2, -0.4], yaw: 4, heel: 14 } }),
  grip: -1,
  props: [block(1, 21, 1.2, -4.9, 2.5, 0, 'wall'), block(1, 21, 1.2, 4.9, 2.5, 0, 'wall'), block(10.8, 1, 1.2, 0, 2.5, 21, 'wall')],
  view: { az: 28 },
})
